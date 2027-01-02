import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import ComponentCard from "../../../../components/common/ComponentCard";
import PageBreadcrumb from "../../../../components/common/PageBreadCrumb";
import PageMeta from "../../../../components/common/PageMeta";
import { useSidebar } from "../../../../context/SidebarContext";
import ExtractedQueueReviewContent from "./components/ExtractedQueueReviewContent";

export default function ExtractedQueueReviewPage() {
  const { id = "" } = useParams();
  const { isExpanded, setIsExpanded } = useSidebar();
  const isExpandedRef = useRef(isExpanded);
  isExpandedRef.current = isExpanded;

  // While viewing a single queued document, shrink the sidebar so it
  // auto-expands on hover. When the user leaves the view page, restore
  // whatever sidebar state was active before they entered (so a previously
  // collapsed sidebar stays collapsed instead of snapping back open).
  //
  // `isExpanded` is read through a ref so the effect only runs once (on mount)
  // and captures the sidebar state at entry. Listing `isExpanded` directly as a
  // dependency would re-capture it on every toggle and restore the wrong state.
  useEffect(() => {
    const wasExpanded = isExpandedRef.current;

    setIsExpanded(false);

    return () => {
      setIsExpanded(wasExpanded);
    };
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
