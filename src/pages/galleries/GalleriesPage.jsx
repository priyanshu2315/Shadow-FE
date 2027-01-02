import { useWatch } from "react-hook-form";
import { PageHead } from "../../components/layout/PageHead.jsx";
import { FRAME_DURATION } from "../../constants/photos.js";
import { useAppForm } from "../../hooks/useAppForm.js";
import { gallerySchema } from "../../validation/gallerySchema.js";
import { GalleryForm } from "./GalleryForm.jsx";
import { GalleryList } from "./GalleryList.jsx";

const EMPTY_GALLERY = { name: "", photos: [], frameDurationMs: FRAME_DURATION.default };

export default function GalleriesPage() {
  const form = useAppForm({ schema: gallerySchema, defaultValues: EMPTY_GALLERY });
  const photos = useWatch({ control: form.control, name: "photos" });

  const copy = (gallery) => {
    form.reset(EMPTY_GALLERY);
    for (const name of ["photos", "frameDurationMs", "name"]) form.setValue(name, gallery[name], { shouldDirty: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageHead
        title="Photo Galleries"
        description="Show your face in the meeting. The agent plays your photos as its video, always with the label “AGENT”."
      />
      <div className="space-y-5">
        <GalleryForm form={form} emptyGallery={EMPTY_GALLERY} />
        <GalleryList hasDraft={photos.length > 0} onCopy={copy} />
      </div>
    </>
  );
}
