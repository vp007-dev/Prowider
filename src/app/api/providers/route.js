import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Provider, LeadAssignment, Lead } from "@/lib/models";

export async function GET() {
  try {
    await dbConnect();
    
    const providers = await Provider.find({}).sort({ id: 1 });
    const assignments = await LeadAssignment.find({}).sort({ assignedAt: -1 });
    const leads = await Lead.find({});

    const result = providers.map((provider) => {
      const providerAssignments = assignments.filter((a) => a.providerId === provider.id);
      
      const providerLeads = providerAssignments.map((a) => {
        const leadObj = leads.find((l) => l._id.toString() === a.leadId.toString());
        return {
          _id: leadObj?._id,
          name: leadObj?.name || "Unknown",
          phone: leadObj?.phone || "Unknown",
          city: leadObj?.city || "Unknown",
          serviceId: leadObj?.serviceId || "Unknown",
          description: leadObj?.description || "Unknown",
          assignedAt: a.assignedAt
        };
      });

      return {
        id: provider.id,
        name: provider.name,
        monthlyQuota: provider.monthlyQuota,
        leadsReceivedCount: provider.leadsReceivedCount,
        remainingQuota: provider.monthlyQuota - provider.leadsReceivedCount,
        leads: providerLeads
      };
    });

    return NextResponse.json({ providers: result });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
