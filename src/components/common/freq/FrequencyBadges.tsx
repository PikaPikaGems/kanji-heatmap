import { KanjiInfoFrequency } from "@/lib/kanji/kanji-worker-types";
import { FreqRankTypeInfo } from "@/components/common/freq/FreqRankTypeInfo";
import { FrequencyBadge } from "@/components/common/freq/FrequencyBadge";
import { inverseFreqMap } from "@/lib/options/options-label-maps";
import {
  GoogleIcon,
  NetflixIcon,
  WikipediaIcon,
  TwitterIcon,
} from "@/components/icons/FreqSourceIcons";

export const FrequencyBadges = ({
  frequency,
}: {
  frequency?: KanjiInfoFrequency;
}) => {
  if (frequency == null) {
    return null;
  }

  return (
    <>
      <FrequencyBadge
        rank={frequency.netflix}
        label="Netflix"
        icon={<NetflixIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.netflix} />}
      />
      <FrequencyBadge
        rank={frequency.google}
        label="Google"
        icon={<GoogleIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.google} />}
      />
      <FrequencyBadge
        rank={frequency.wkfr}
        label="Wikipedia"
        icon={<WikipediaIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.wkfr} />}
      />

      <FrequencyBadge
        rank={frequency.twitter}
        label="Twitter"
        icon={<TwitterIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.twitter} />}
      />
    </>
  );
};
