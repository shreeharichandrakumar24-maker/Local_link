import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  size?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
}

const RatingStars = ({ rating, size = 16, interactive = false, onRate }: RatingStarsProps) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onRate?.(star)}
          className={interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}
        >
          <Star
            size={size}
            className={
              star <= Math.round(rating)
                ? "fill-accent text-accent"
                : "fill-none text-muted-foreground/30"
            }
          />
        </button>
      ))}
    </div>
  );
};

export default RatingStars;
