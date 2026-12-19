import type { ReactNode } from 'react'

type Props = {
    label: string
    error?: string
    children: ReactNode
}

export default function FormField({ label, error, children }: Props) {
    return (
        <label className="field">
            <span>{label}</span>
            {children}
            {error && <small className="field-error">{error}</small>}
        </label>
    )
}
