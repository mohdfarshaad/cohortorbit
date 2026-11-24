import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function Searchbar() {
  return (
    <Field orientation="horizontal">
      <Input type="search" placeholder="Search..." />
    </Field>
  );
}
