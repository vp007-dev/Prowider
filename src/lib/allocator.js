import { Mutex } from "async-mutex";
import dbConnect from "./db";
import { Lead, Provider, LeadAssignment } from "./models";

const allocatorMutex = new Mutex();

export async function allocateLead(leadData) {
  await dbConnect();

  return await allocatorMutex.runExclusive(async () => {
    const existingLead = await Lead.findOne({
      phone: leadData.phone,
      serviceId: leadData.serviceId
    });

    if (existingLead) {
      throw new Error("Duplicate lead: Same phone number cannot request the same service twice");
    }

    const allProviders = await Provider.find({});
    
    let mandatoryIds = [];
    let fairPoolIds = [];

    if (leadData.serviceId === "service-1") {
      mandatoryIds = [1];
      fairPoolIds = [2, 3, 4];
    } else if (leadData.serviceId === "service-2") {
      mandatoryIds = [5];
      fairPoolIds = [6, 7, 8];
    } else if (leadData.serviceId === "service-3") {
      mandatoryIds = [1, 4];
      fairPoolIds = [2, 3, 5, 6, 7, 8];
    } else {
      throw new Error("Invalid service type selection");
    }

    const assignedProviderIds = [];

    for (const mId of mandatoryIds) {
      const prov = allProviders.find((p) => p.id === mId);
      if (prov && prov.leadsReceivedCount < prov.monthlyQuota) {
        assignedProviderIds.push(mId);
      }
    }

    const slotsNeeded = 3 - assignedProviderIds.length;

    if (slotsNeeded > 0) {
      const eligibleFairProviders = allProviders.filter((p) => {
        return (
          fairPoolIds.includes(p.id) &&
          !assignedProviderIds.includes(p.id) &&
          p.leadsReceivedCount < p.monthlyQuota
        );
      });

      eligibleFairProviders.sort((a, b) => {
        const timeA = a.lastAssignedAt ? new Date(a.lastAssignedAt).getTime() : 0;
        const timeB = b.lastAssignedAt ? new Date(b.lastAssignedAt).getTime() : 0;
        if (timeA !== timeB) {
          return timeA - timeB;
        }
        return a.id - b.id;
      });

      const selectedFair = eligibleFairProviders.slice(0, slotsNeeded);
      for (const p of selectedFair) {
        assignedProviderIds.push(p.id);
      }
    }

    const finalSlotsNeeded = 3 - assignedProviderIds.length;
    if (finalSlotsNeeded > 0) {
      const otherEligibleProviders = allProviders.filter((p) => {
        return !assignedProviderIds.includes(p.id) && p.leadsReceivedCount < p.monthlyQuota;
      });

      otherEligibleProviders.sort((a, b) => {
        const timeA = a.lastAssignedAt ? new Date(a.lastAssignedAt).getTime() : 0;
        const timeB = b.lastAssignedAt ? new Date(b.lastAssignedAt).getTime() : 0;
        if (timeA !== timeB) {
          return timeA - timeB;
        }
        return a.id - b.id;
      });

      const fallbackSelected = otherEligibleProviders.slice(0, finalSlotsNeeded);
      for (const p of fallbackSelected) {
        assignedProviderIds.push(p.id);
      }
    }

    if (assignedProviderIds.length < 3) {
      throw new Error("Unable to assign exactly 3 providers due to insufficient provider monthly quotas");
    }

    const newLead = new Lead({
      name: leadData.name,
      phone: leadData.phone,
      city: leadData.city,
      serviceId: leadData.serviceId,
      description: leadData.description
    });

    await newLead.save();

    const timestamp = new Date();
    const assignedProviders = [];

    for (const pId of assignedProviderIds) {
      const prov = allProviders.find((p) => p.id === pId);
      prov.leadsReceivedCount += 1;
      prov.lastAssignedAt = timestamp;
      await prov.save();

      const assignment = new LeadAssignment({
        leadId: newLead._id,
        providerId: pId,
        assignedAt: timestamp
      });
      await assignment.save();

      assignedProviders.push({
        id: prov.id,
        name: prov.name,
        remainingQuota: prov.monthlyQuota - prov.leadsReceivedCount
      });
    }

    return {
      lead: newLead,
      assignedProviders
    };
  });
}
