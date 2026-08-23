import { Checkbox } from "@/shared/components/Checkbox";

type Props = {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: React.ReactNode;
  error?: string;
};

export const TermsCheckbox = (props: Props) => <Checkbox {...props} />;
