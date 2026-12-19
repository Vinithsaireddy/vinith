// Adapted from Magic UI Orbiting Circles (MIT). See THIRD_PARTY_NOTICES.md.
import { Children, type CSSProperties, type ReactNode } from "react";
export function OrbitingCircles({
  children,
  radius,
  duration,
  reverse = false,
  paused = false,
}: {
  children: ReactNode;
  radius: number;
  duration: number;
  reverse?: boolean;
  paused?: boolean;
}) {
  return (
    <div
      className="orbit-ring"
      data-paused={paused}
      style={
        {
          "--radius": `${radius}px`,
          "--duration": `${duration}s`,
        } as CSSProperties
      }
    >
      <div className="orbit-path" aria-hidden="true" />
      {Children.map(children, (child, index) => (
        <div
          className="orbit-item"
          style={
            {
              "--angle": `${(360 / Children.count(children)) * index}deg`,
              animationDirection: reverse ? "reverse" : "normal",
            } as CSSProperties
          }
        >
          {child}
        </div>
      ))}
    </div>
  );
}
