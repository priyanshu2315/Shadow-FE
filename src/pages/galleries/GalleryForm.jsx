import { useId } from "react";
import { useWatch } from "react-hook-form";
import { Button } from "../../components/buttons/Button.jsx";
import { FormError } from "../../components/forms/FormError.jsx";
import { FormField } from "../../components/forms/FormField.jsx";
import { TextField } from "../../components/inputs/TextField.jsx";
import { Card } from "../../components/layout/Card.jsx";
import { FRAME_DURATION } from "../../constants/photos.js";
import { createGallery } from "../../redux/actions/galleryActions.js";
import { notify } from "../../utils/notify.js";
import { PhotoPreview } from "./PhotoPreview.jsx";
import { PhotosField } from "./PhotosField.jsx";

function SpeedField({ value, onChange, onBlur, name, ref }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex justify-between gap-3 font-medium">
        Time per photo <span className="mono">{value} ms</span>
      </label>
      <input
        ref={ref}
        id={id}
        name={name}
        type="range"
        min={FRAME_DURATION.min}
        max={FRAME_DURATION.max}
        step={FRAME_DURATION.step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        onBlur={onBlur}
        aria-describedby={`${id}-hint`}
        className="w-full accent-blue"
      />
      <p id={`${id}-hint`} className="text-[13px] text-ink-2">
        Further left is faster and looks more like a movement.
      </p>
    </div>
  );
}

function DraftPreview({ control }) {
  const photos = useWatch({ control, name: "photos" });
  const frameDurationMs = useWatch({ control, name: "frameDurationMs" });
  return <PhotoPreview photos={photos} frameDurationMs={frameDurationMs} />;
}

// `form` belongs to the page, which can also fill it with the photos of a saved gallery.
export function GalleryForm({ form, emptyGallery }) {
  const { control, formState, submit, reset } = form;
  const save = submit(createGallery, {
    onSuccess: (gallery) => {
      notify.saved(gallery.name);
      reset(emptyGallery);
    },
  });

  return (
    <form onSubmit={save} noValidate className="grid items-start gap-5 xl:grid-cols-[1fr_26rem]">
      <Card title="New gallery" description="Keep the device still, so that only your face moves between the photos.">
        <FormField control={control} name="photos" as={PhotosField} disabled={formState.isSubmitting} />
      </Card>
      <Card title="Preview and save" description="This is what the others see in the meeting.">
        <div className="space-y-4">
          <DraftPreview control={control} />
          <FormField control={control} name="frameDurationMs" as={SpeedField} />
          <FormField control={control} name="name" as={TextField} label="Gallery name" placeholder="Office" maxLength={60} autoComplete="off" />
          <FormError control={control} />
          <div className="flex gap-2">
            <Button type="submit" variant="primary" loading={formState.isSubmitting} className="flex-1">
              Save gallery
            </Button>
            <Button disabled={!formState.isDirty || formState.isSubmitting} onClick={() => reset(emptyGallery)}>
              Clear
            </Button>
          </div>
        </div>
      </Card>
    </form>
  );
}
