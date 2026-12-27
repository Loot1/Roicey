import { useId, useLayoutEffect, useRef } from 'react'

type ConfirmDialogProps = {
    title: string
    message: string
    cancelLabel: string
    confirmLabel: string
    onCancel: () => void
    onConfirm: () => void
}

/**
 * Open for as long as it is mounted. A native modal `<dialog>`: the browser
 * moves the focus into it, keeps it there, and answers to Escape.
 */
export function ConfirmDialog({ title, message, cancelLabel, confirmLabel, onCancel, onConfirm }: ConfirmDialogProps) {
    const dialogRef = useRef<HTMLDialogElement | null>(null)
    const titleId = useId()
    const messageId = useId()

    // A layout effect: its cleanup runs while the dialog is still in the page,
    // and closing it there is what gives the focus back to where it was.
    useLayoutEffect(() => {
        const dialog = dialogRef.current
        dialog?.showModal()

        return () => dialog?.close()
    }, [])

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={messageId}
            onCancel={(event) => {
                event.preventDefault()
                onCancel()
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-6 text-base-content shadow-xl backdrop:bg-black/60"
        >
            <h2 id={titleId} className="text-[22px] font-bold leading-snug">{title}</h2>
            <p id={messageId} className="mt-2 text-[15px] text-body">{message}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button type="button" className="btn btn-ghost border-edge" onClick={onCancel}>{cancelLabel}</button>
                <button type="button" className="btn btn-primary" onClick={onConfirm}>{confirmLabel}</button>
            </div>
        </dialog>
    )
}
