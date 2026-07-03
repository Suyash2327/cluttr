import { useState } from "react";
import type { IconType } from "react-icons";
import { LuEye, LuEyeOff } from "react-icons/lu";

interface Props {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: IconType;
  error?: string;
  autoComplete?: string;
}

export function TextField({ id, label, type = "text", value, onChange, placeholder, icon: Icon, error, autoComplete }: Props) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && show ? "text" : type;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink-soft">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        )}
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`field ${Icon ? "pl-10" : ""} ${isPassword ? "pr-10" : ""} ${error ? "field-error" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <LuEyeOff /> : <LuEye />}
          </button>
        )}
      </div>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}
