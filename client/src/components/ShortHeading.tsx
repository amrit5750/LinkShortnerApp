import React from "react";

interface ShortHeadingProps {
  text?: string;
}

export default function ShortHeading({
  text = "Short URL",
}: ShortHeadingProps) {
  return (
    <h1 className="text-4xl font-bold mb-6 text-cyan-400 text-center">
      {text}
    </h1>
  );
}
