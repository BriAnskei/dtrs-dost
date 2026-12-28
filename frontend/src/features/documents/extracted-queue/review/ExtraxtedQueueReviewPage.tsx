import { useEffect } from "react";
import { useParams } from "react-router";
import ComponentCard from "../../../../components/common/ComponentCard";
import PageBreadcrumb from "../../../../components/common/PageBreadCrumb";
import PageMeta from "../../../../components/common/PageMeta";
import { useSidebar } from "../../../../context/SidebarContext";
import ExtractedQueueReviewContent from "./components/ExtractedQueueReviewContent";

export default function ExtractedQueueReviewPage() {
  const { id = "" } = useParams();
  const { isExpanded, setIsExpanded } = useSidebar();

  // While viewing a single queued document, shrink the sidebar so it
  // auto-expands on hover. When the user leaves the view page, restore
  // whatever sidebar state was active before they entered (so a previously
  // collapsed sidebar stays collapsed instead of snapping back open).
  useEffect(() => {
    const wasExpanded = isExpanded;
    setIsExpanded(false);

    return () => {
      setIsExpanded(wasExpanded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setIsExpanded]);

  return (
    <>
      <PageMeta
        title="Review Extraction | Document Tracking System"
        description="Check the extracted fields against the uploaded document."
      />
      <PageBreadcrumb pageTitle="Extracted Queue" variant="single" />
      <div className="space-y-6">
        <ComponentCard>
          {/* key resets the edits if the route param changes */}
          <ExtractedQueueReviewContent key={id} id={id} />
        </ComponentCard>
      </div>
    </>
  );
}
