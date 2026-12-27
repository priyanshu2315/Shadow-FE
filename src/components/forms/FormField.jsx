import { Controller } from "react-hook-form";

// Connects one field component with React Hook Form:
// <FormField control={control} name="email" as={TextField} label="Email" />
export function FormField({ control, name, as: Component, onValueChange, ...props }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Component
          {...field}
          {...props}
          onChange={(event) => {
            field.onChange(event);
            onValueChange?.(event?.target ? event.target.value : event);
          }}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
