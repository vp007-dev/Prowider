import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true }
});

const ProviderSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  monthlyQuota: { type: Number, default: 10 },
  leadsReceivedCount: { type: Number, default: 0 },
  lastAssignedAt: { type: Date, default: null }
});

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  city: { type: String, required: true },
  serviceId: { type: String, required: true },
  description: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

LeadSchema.index({ phone: 1, serviceId: 1 }, { unique: true });

const LeadAssignmentSchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: true },
  providerId: { type: Number, required: true },
  assignedAt: { type: Date, default: Date.now }
});

LeadAssignmentSchema.index({ leadId: 1, providerId: 1 }, { unique: true });

const WebhookEventSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  processedAt: { type: Date, default: Date.now }
});

export const Service = mongoose.models.Service || mongoose.model("Service", ServiceSchema);
export const Provider = mongoose.models.Provider || mongoose.model("Provider", ProviderSchema);
export const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
export const LeadAssignment = mongoose.models.LeadAssignment || mongoose.model("LeadAssignment", LeadAssignmentSchema);
export const WebhookEvent = mongoose.models.WebhookEvent || mongoose.model("WebhookEvent", WebhookEventSchema);
