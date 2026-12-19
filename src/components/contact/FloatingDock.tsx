// Distance-based magnification adapted from Magic UI Dock (MIT).
import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Github, Phone, Copy, Mail, Linkedin, FileText } from "lucide-react";
import { profile } from "@/data/profile";
import { useMedia } from "@/hooks/use-media";
function DockIcon({
  mouseX,
  disabled,
  label,
  icon,
  href,
  download,
  onClick,
}: {
  mouseX: MotionValue<number>;
  disabled: boolean;
  label: string;
  icon: ReactNode;
  href?: string;
  download?: boolean;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const distance = useTransform(mouseX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    return disabled || !box ? Infinity : x - box.x - box.width / 2;
  });
  const size = useTransform(distance, [-140, 0, 140], [48, 72, 48]);
  const width = useSpring(size, { stiffness: 300, damping: 24, mass: 0.5 });
  const iconSize = useTransform(width, [48, 72], [24, 34]);
  const contents = (
    <>
      <motion.span
        className="dock-icon-svg"
        style={{ width: iconSize, height: iconSize }}
      >
        {icon}
      </motion.span>
      <span className="dock-tooltip">{label}</span>
    </>
  );
  return (
    <motion.div
      ref={ref}
      className="dock-item"
      style={{ width: disabled ? 48 : width, height: disabled ? 48 : width }}
      onFocus={() => {
        if (!disabled) {
          const b = ref.current!.getBoundingClientRect();
          mouseX.set(b.x + b.width / 2);
        }
      }}
      onBlur={() => mouseX.set(Infinity)}
    >
      {href ? (
        <a
          href={href}
          aria-label={label}
          download={download || undefined}
          target={href.startsWith("https:") ? "_blank" : undefined}
          rel={href.startsWith("https:") ? "noopener noreferrer" : undefined}
        >
          {contents}
        </a>
      ) : (
        <button type="button" aria-label={label} onClick={onClick}>
          {contents}
        </button>
      )}
    </motion.div>
  );
}
export function FloatingDock({
  motionPaused,
  onCopy,
}: {
  motionPaused: boolean;
  onCopy: () => void;
}) {
  const mouseX = useMotionValue(Infinity);
  const touch = useMedia("(hover: none), (max-width: 639px)");
  const items = [
    { label: "GitHub", icon: <Github />, href: profile.github },
    { label: "Call Me", icon: <Phone />, href: profile.phoneHref },
    { label: "Copy Number", icon: <Copy />, onClick: onCopy },
    { label: "Email Me", icon: <Mail />, href: `mailto:${profile.email}` },
    { label: "LinkedIn", icon: <Linkedin />, href: profile.linkedin },
    {
      label: "Download Resume",
      icon: <FileText />,
      href: profile.resume,
      download: true,
    },
  ];
  return (
    <div className="dock-wrap">
      <nav
        className="floating-dock glass-surface"
        aria-label="Contact and social actions"
        onMouseMove={(e) => {
          if (!touch && !motionPaused) mouseX.set(e.clientX);
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
      >
        {items.map((item) => (
          <DockIcon
            key={item.label}
            {...item}
            mouseX={mouseX}
            disabled={touch || motionPaused}
          />
        ))}
      </nav>
      <p className="dock-hint mono">FIND ME AROUND THE INTERNET</p>
    </div>
  );
}
