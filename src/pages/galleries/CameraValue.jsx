import { useSelector } from "react-redux";
import { useFetch } from "../../hooks/useFetch.js";
import { fetchGalleries } from "../../redux/actions/galleryActions.js";

// The API returns only the ID, so the name comes from the list.
function GalleryName({ id }) {
  const galleries = useSelector((state) => state.galleries.data);
  useFetch(fetchGalleries);
  const name = galleries?.find((gallery) => gallery.id === id)?.name;
  return name ? `Photo gallery “${name}”` : "Photo gallery";
}

// What the camera of a schedule or call shows.
export function CameraValue({ of: { camera, photoGalleryId } }) {
  if (photoGalleryId) return <GalleryName id={photoGalleryId} />;
  return camera ? "On" : "Off";
}
