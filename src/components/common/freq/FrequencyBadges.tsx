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
import { useFreqBadgeStyle } from "@/hooks/use-freq-badge-style";

export const FrequencyBadges = ({
  frequency,
}: {
  frequency?: KanjiInfoFrequency;
}) => {
  const [variant] = useFreqBadgeStyle();

  if (frequency == null) {
    return null;
  }

  // No gap between the badges: they read as one row of ranks.
  return (
    <div className="flex flex-wrap justify-center m-1">
      <FrequencyBadge
        variant={variant}
        rank={frequency.netflix}
        label="Netflix"
        icon={<NetflixIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.netflix} />}
      />
      <FrequencyBadge
        variant={variant}
        rank={frequency.google}
        label="Google"
        icon={<GoogleIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.google} />}
      />
      <FrequencyBadge
        variant={variant}
        rank={frequency.wkfr}
        label="Wikipedia"
        icon={<WikipediaIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.wkfr} />}
      />
      <FrequencyBadge
        variant={variant}
        rank={frequency.twitter}
        label="Twitter"
        icon={<TwitterIcon />}
        content={<FreqRankTypeInfo value={inverseFreqMap.twitter} />}
      />
    </div>
  );
};
