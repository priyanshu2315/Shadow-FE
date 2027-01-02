import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { SelectField } from "../../components/inputs/SelectField.jsx";
import { ROUTES } from "../../constants/routes.js";
import { useFetch } from "../../hooks/useFetch.js";
import { fetchGalleries } from "../../redux/actions/galleryActions.js";

const OFF = { value: "", label: "Off" };

// Value: the ID of a gallery, or "" for no video.
export function GallerySelectField(props) {
  const { data, loading } = useSelector((state) => state.galleries);
  useFetch(fetchGalleries);
  const hasGalleries = data?.length > 0;
  return (
    <div className="py-2.5">
      <SelectField
        {...props}
        label="Camera"
        options={[OFF, ...(data ?? []).map(({ id, name }) => ({ value: id, label: name }))]}
        isLoading={loading}
        placeholder={loading ? "Loading…" : "Choose a gallery"}
        hint={
          <>
            {hasGalleries ? "Plays your photos, labelled as agent. " : "To show your face, add photos first. "}
            <Link to={ROUTES.GALLERIES} className="link">
              {hasGalleries ? "Photo galleries" : "Add a photo gallery"}
            </Link>
          </>
        }
      />
    </div>
  );
}
