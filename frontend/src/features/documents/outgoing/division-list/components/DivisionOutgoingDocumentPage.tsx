import ComponentCard from "../../../../../components/common/ComponentCard";
import PageBreadcrumb from "../../../../../components/common/PageBreadCrumb";
import PageMeta from "../../../../../components/common/PageMeta";
import DivisionOutgoingDocumentsTable from "./DivisionOutgoingDocumentTable";

export default function DivisionOutgoingDocumentsPage() {
  return (
    <>
      <PageMeta
        title="Division Outgoing Documents | Document Tracking System"
        description="Browse outgoing documents made available to your division for information — search, filter by status and date routed, and sort."
      />
      <PageBreadcrumb pageTitle="Distributions page" variant="single" />
      <div className="space-y-6">
        <ComponentCard>
          variant
          <DivisionOutgoingDocumentsTable />
        </ComponentCard>
      </div>
    </>
  );
}
