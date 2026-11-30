import React, { useState } from "react";
import {
  CheckIcon,
  ClockIcon,
  ShareIcon,
  TagIcon,
  XIcon,
} from "@/components/icons/Icons";
import { BlogPost } from "@/types/portfolio";

interface BlogPostModalProps {
  post: BlogPost | null;
  onClose: () => void;
}

export const BlogPostModal: React.FC<BlogPostModalProps> = ({
  post,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!post) return null;

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border bg-card">
          <div>
            <div className="flex items-center gap-2 text-xs text-primary font-mono uppercase tracking-wider mb-2">
              <span>{post.category}</span>
              <span aria-hidden="true" className="text-muted-foreground/70">
                ·
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <ClockIcon className="w-3 h-3 text-warning" />
                {post.readingTimeMinutes} min read
              </span>
              <span aria-hidden="true" className="text-muted-foreground/70">
                ·
              </span>
              <span className="text-muted-foreground">{post.publishedAt}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight leading-snug">
              {post.title}
            </h1>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
            aria-label="Close article"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Article Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-5 text-sm sm:text-base text-foreground/80 leading-relaxed font-sans">
          {/* Excerpt Lead */}
          <div className="p-4 rounded-xl bg-muted/80 border border-border text-foreground font-medium italic text-sm">
            {post.excerpt}
          </div>

          {/* Formatted Content with Markdown headings simulation */}
          <div className="space-y-4 prose prose-invert max-w-none text-foreground">
            {post.content.split("\n\n").map((paragraph, idx) => {
              if (paragraph.startsWith("### ")) {
                return (
                  <h3
                    key={idx}
                    className="text-base sm:text-lg font-bold text-foreground pt-3 border-t border-border/80"
                  >
                    {paragraph.replace("### ", "")}
                  </h3>
                );
              }
              if (
                paragraph.startsWith("1. ") ||
                paragraph.startsWith("2. ") ||
                paragraph.startsWith("3. ")
              ) {
                return (
                  <div
                    key={idx}
                    className="pl-4 border-l-2 border-primary/60 my-2 text-sm text-foreground"
                  >
                    {paragraph}
                  </div>
                );
              }
              return (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-foreground/80 leading-relaxed"
                >
                  {paragraph}
                </p>
              );
            })}
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="pt-6 border-t border-border flex flex-wrap items-center gap-2">
              <TagIcon className="w-3.5 h-3.5 text-muted-foreground" />
              {post.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded bg-card text-xs font-mono text-muted-foreground border border-border"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-border bg-card flex items-center justify-between gap-4">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground/80 hover:text-foreground bg-accent hover:bg-accent transition-colors"
          >
            {copied ? (
              <>
                <CheckIcon className="w-3.5 h-3.5 text-success" />
                <span className="text-success">Link Copied</span>
              </>
            ) : (
              <>
                <ShareIcon className="w-3.5 h-3.5 text-primary" />
                <span>Share Article</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            Done Reading
          </button>
        </div>
      </div>
    </div>
  );
};
