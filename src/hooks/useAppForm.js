import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { showServerError } from "../components/forms/serverErrors.js";

// React Hook Form with a Yup schema. `submit(thunk)` returns the submit handler of a form:
// `prepare` turns the values into the argument of the thunk, `onSuccess` receives the answer.
// `mode` and `context` are the options of useForm; Yup tests can read `context`.
export function useAppForm({ schema, defaultValues, mode, context }) {
  const dispatch = useDispatch();
  const form = useForm({ resolver: yupResolver(schema), defaultValues, mode, context });

  const submit = (thunk, { prepare = (values) => values, onSuccess, onError } = {}) =>
    form.handleSubmit(async (values) => {
      const sent = { ...form.getValues() };
      const result = await dispatch(thunk(prepare(values)));
      if (thunk.fulfilled.match(result)) {
        await onSuccess?.(result.payload, values);
        return;
      }
      showServerError(form, result.payload, sent);
      onError?.(result.payload);
    });

  return { ...form, submit };
}
