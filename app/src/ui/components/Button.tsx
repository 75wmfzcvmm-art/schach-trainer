import type { ButtonHTMLAttributes, ComponentChildren } from "preact";

type Variant = "primary" | "secondary" | "success" | "danger" | "ghost";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "size" | "icon" | "type"> & {
  variant?: Variant;
  size?: "lg" | "md" | "sm";
  block?: boolean;
  icon?: ComponentChildren;
  disabled?: boolean;
  type?: "button" | "submit";
};

export function Button({ variant = "secondary", size = "md", block, icon, children, class: cls, type = "button", ...rest }: ButtonProps) {
  const classes = ["btn", `btn--${variant}`, size !== "md" && `btn--${size}`, block && "btn--block", cls].filter(Boolean).join(" ");
  return (
    <button type={type} class={classes} {...rest}>
      {icon}
      {children}
    </button>
  );
}
