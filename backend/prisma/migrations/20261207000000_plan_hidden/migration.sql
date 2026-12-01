-- Admin "Hide": a hidden Travel Plan disappears for everyone but keeps all its data and can be restored.
ALTER TABLE "TravelPlan" ADD COLUMN "hidden" BOOLEAN NOT NULL DEFAULT false;
