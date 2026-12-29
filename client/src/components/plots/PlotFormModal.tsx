import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { plotFormSchema, soilTypes, irrigationMethods, cropStages, type PlotFormValues } from "../../schemas";
import { CROP_STAGE_LABELS, IRRIGATION_LABELS, SOIL_TYPE_LABELS } from "../../lib/format";
import { apiRequest } from "../../lib/api";
import type { Plot } from "../../types";
import { Button, Input, Modal, Select, useToast } from "../ui";

interface PlotFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (plot: Plot) => void;
  initialPlot?: Plot | null;
  defaultRegion?: string;
}

export function PlotFormModal({
  open,
  onClose,
  onSaved,
  initialPlot,
  defaultRegion = "",
}: PlotFormModalProps) {
  const { showToast } = useToast();
  const isEditing = Boolean(initialPlot);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PlotFormValues>({
    resolver: zodResolver(plotFormSchema),
    defaultValues: {
      name: "",
      region: defaultRegion,
      area_value: 2,
      area_unit: "hectares",
      soil_type: "alluvial",
      soil_ph: null,
      nitrogen_kg_ha: null,
      phosphorus_kg_ha: null,
      potassium_kg_ha: null,
      irrigation_method: "drip",
      current_crop: "",
      crop_stage: "pre_sowing",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (initialPlot) {
      reset({
        name: initialPlot.name,
        region: initialPlot.region,
        area_value: Number(initialPlot.area_value),
        area_unit: initialPlot.area_unit,
        soil_type: initialPlot.soil_type,
        soil_ph: initialPlot.soil_ph !== null ? Number(initialPlot.soil_ph) : null,
        nitrogen_kg_ha: initialPlot.nitrogen_kg_ha !== null ? Number(initialPlot.nitrogen_kg_ha) : null,
        phosphorus_kg_ha: initialPlot.phosphorus_kg_ha !== null ? Number(initialPlot.phosphorus_kg_ha) : null,
        potassium_kg_ha: initialPlot.potassium_kg_ha !== null ? Number(initialPlot.potassium_kg_ha) : null,
        irrigation_method: initialPlot.irrigation_method,
        current_crop: initialPlot.current_crop || "",
        crop_stage: initialPlot.crop_stage,
      });
    } else {
      reset({
        name: "",
        region: defaultRegion,
        area_value: 2,
        area_unit: "hectares",
        soil_type: "alluvial",
        soil_ph: null,
        nitrogen_kg_ha: null,
        phosphorus_kg_ha: null,
        potassium_kg_ha: null,
        irrigation_method: "drip",
        current_crop: "",
        crop_stage: "pre_sowing",
      });
    }
  }, [open, initialPlot, defaultRegion, reset]);

  const onSubmit = async (values: PlotFormValues) => {
    try {
      if (isEditing && initialPlot) {
        const res = await apiRequest<{ plot: Plot }>(`/plots/${initialPlot.id}`, {
          method: "PATCH",
          body: values,
        });
        showToast("Plot updated successfully.", "success");
        onSaved(res.plot);
      } else {
        const res = await apiRequest<{ plot: Plot }>("/plots", {
          method: "POST",
          body: values,
        });
        showToast("Farm plot created successfully.", "success");
        onSaved(res.plot);
      }
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save farm plot.", "error");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Farm Plot" : "Add New Farm Plot"}
      description="Enter field size, soil test values (optional), and irrigation details for hyper-local advisories."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Plot Name *"
            placeholder="e.g., North Block A"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Region (State / District) *"
            placeholder="e.g., Karnataka / Mysuru"
            error={errors.region?.message}
            {...register("region")}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Area *"
            type="number"
            step="0.01"
            min="0.01"
            error={errors.area_value?.message}
            {...register("area_value")}
          />
          <Select label="Unit *" error={errors.area_unit?.message} {...register("area_unit")}>
            <option value="hectares">Hectares</option>
            <option value="acres">Acres</option>
          </Select>
          <Select label="Soil Type *" error={errors.soil_type?.message} {...register("soil_type")}>
            {soilTypes.map((type) => (
              <option key={type} value={type}>
                {SOIL_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
            Soil Test Readings (Optional — leave blank if untested)
          </p>
          <div className="grid gap-3 sm:grid-cols-4">
            <Input
              label="Soil pH"
              type="number"
              step="0.1"
              placeholder="6.5"
              hint="3.0 – 10.0"
              error={errors.soil_ph?.message}
              {...register("soil_ph")}
            />
            <Input
              label="Nitrogen (kg/ha)"
              type="number"
              step="0.1"
              placeholder="120"
              error={errors.nitrogen_kg_ha?.message}
              {...register("nitrogen_kg_ha")}
            />
            <Input
              label="Phosphorus (kg/ha)"
              type="number"
              step="0.1"
              placeholder="45"
              error={errors.phosphorus_kg_ha?.message}
              {...register("phosphorus_kg_ha")}
            />
            <Input
              label="Potassium (kg/ha)"
              type="number"
              step="0.1"
              placeholder="180"
              error={errors.potassium_kg_ha?.message}
              {...register("potassium_kg_ha")}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Irrigation Method *"
            error={errors.irrigation_method?.message}
            {...register("irrigation_method")}
          >
            {irrigationMethods.map((method) => (
              <option key={method} value={method}>
                {IRRIGATION_LABELS[method]}
              </option>
            ))}
          </Select>
          <Input
            label="Current Crop"
            placeholder="e.g., Wheat, Tomato"
            error={errors.current_crop?.message}
            {...register("current_crop")}
          />
          <Select label="Crop Stage" error={errors.crop_stage?.message} {...register("crop_stage")}>
            {cropStages.map((stage) => (
              <option key={stage} value={stage}>
                {CROP_STAGE_LABELS[stage]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Save Changes" : "Create Plot"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
