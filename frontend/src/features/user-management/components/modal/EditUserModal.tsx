import Input from "../../../../components/form/input/InputField";
import Modal from "../../../../components/Modal";
import { useEditUserFormModal } from "../../hooks/use-edit-user-form-modal";
import type { UserFormState } from "../../types/create-user.type";
import DivisionCombobox from "../DivisionCombobox";

export default function EditUserModal({
  initial,
  onClose,
  userId,
}: {
  initial: UserFormState;
  onClose: () => void;
  userId: string;
}) {
  const { form, setForm, errors, setErrors, isSubmitting, handleSubmit } =
    useEditUserFormModal(initial, onClose, userId);

  return (
    <Modal
      onClose={onClose}
      size="md"
      closeDisabled={isSubmitting}
      onSubmit={handleSubmit}
      header={
        <>
          <div>
            <h2 className="text-theme-sm font-semibold text-gray-800 dark:text-white/90">
              Edit User
            </h2>
            <p className="text-theme-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Update user details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-900 dark:hover:text-gray-200 transition-colors disabled:opacity-50"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </>
      }
      body={
        <div className="space-y-4">
          <Input
            size="sm"
            label="Full Name"
            labelRequired
            id="name"
            value={form.name ?? ""}
            onChange={(e) => {
              setForm((f) => ({ ...f, name: e.target.value }));
              setErrors((er) => ({ ...er, name: undefined }));
            }}
            placeholder="e.g. Engr. Juan dela Cruz"
            error={errors.name}
          />
          <Input
            size="sm"
            label="Position"
            labelOptional
            id="position"
            value={form.position ?? ""}
            onChange={(e) => {
              setForm((f) => ({ ...f, position: e.target.value }));
              setErrors((er) => ({ ...er, position: undefined }));
            }}
            placeholder="e.g. Highway Division Head"
            error={errors.position}
          />

          {form.role === "Division" && (
            <DivisionCombobox
              value={form.division}
              onChange={(division) => {
                setForm((f) => ({ ...f, division: division ?? undefined }));
                setErrors((er) => ({ ...er, division: undefined }));
              }}
              error={errors.division}
              allowCreate
              disabled={isSubmitting}
              required
            />
          )}

          <Input
            size="sm"
            type="email"
            label="Email"
            labelRequired
            id="email"
            name="new-username"
            autoComplete="new-password"
            value={form.email ?? ""}
            onChange={(e) => {
              setForm((f) => ({ ...f, email: e.target.value }));
              setErrors((er) => ({ ...er, email: undefined }));
            }}
            placeholder="e.g. user@peo.gov.ph"
            error={errors.email}
          />
          <Input
            size="sm"
            type="tel"
            label="Contact Number"
            labelOptional
            id="contact"
            value={form.contact ?? ""}
            onChange={(e) => {
              setForm((f) => ({ ...f, contact: e.target.value }));
              setErrors((er) => ({ ...er, contact: undefined }));
            }}
            placeholder="e.g. +63 917 123 4567"
            error={errors.contact}
          />
        </div>
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-theme-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:border-gray-300 dark:border-white/8 dark:text-gray-400 dark:hover:text-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-theme-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Saving…" : "Save Changes"}
          </button>
        </>
      }
    />
  );
}
