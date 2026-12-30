import { editReviewPilePageMeta } from "@/lib/pages/nav-links";
import { EditReviewPileIsland } from "./EditIsland";
import { EditScreen } from "./EditScreen";
import { ReviewPileToggle } from "./ReviewPileToggle";

/** /review-pile/edit: a tap adds the kanji to the review pile or removes it. */
const EditReviewPileScreen = () => (
  <EditScreen
    meta={editReviewPilePageMeta}
    Toggle={ReviewPileToggle}
    Island={EditReviewPileIsland}
    needsPile
  />
);

export default EditReviewPileScreen;
