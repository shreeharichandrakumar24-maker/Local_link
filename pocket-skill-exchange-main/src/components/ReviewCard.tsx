import RatingStars from "./RatingStars";
import type { Review } from "@/data/mockData";
import { User } from "lucide-react";

interface ReviewCardProps {
  review: Review;
}

const ReviewCard = ({ review }: ReviewCardProps) => {
  return (
    <div className="p-4 rounded-lg bg-muted/50 border">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <User size={14} className="text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{review.reviewerName}</p>
          <p className="text-xs text-muted-foreground">{review.date}</p>
        </div>
        <div className="ml-auto">
          <RatingStars rating={review.rating} size={12} />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{review.comment}</p>
    </div>
  );
};

export default ReviewCard;
