import { useLayoutEffect, useRef, type ComponentProps } from "react";
import * as Slider from "@radix-ui/react-slider";
import * as RadioGroup from "@radix-ui/react-radio-group";

// Adapted from shadcn/ui Radio Group (MIT). The item includes its label for a larger hit target.
export function ChoiceGroup(props: ComponentProps<typeof RadioGroup.Root>) {
  return <RadioGroup.Root data-slot="radio-group" orientation="horizontal" {...props} />;
}
// The designs.here segmented control marker, adapted to our shadcn radio group.
export function ModeChoiceGroup({ value, ...props }: ComponentProps<typeof RadioGroup.Root>) {
  const group = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = group.current;
    if (!element) return;
    const place = () => {
      const picked = element.querySelector<HTMLElement>('[aria-checked="true"]');
      if (!picked) return;
      element.style.setProperty("--mode-left", picked.offsetLeft + "px");
      element.style.setProperty("--mode-width", picked.offsetWidth + "px");
    };
    place();
    const watcher = new ResizeObserver(place);
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [value]);

  return <ChoiceGroup ref={group} value={value} {...props} />;
}
export function ChoiceItem({ children, ...props }: ComponentProps<typeof RadioGroup.Item>) {
  return (
    <RadioGroup.Item data-slot="radio-group-item" {...props}>
      {children}
    </RadioGroup.Item>
  );
}

// shadcn/ui Slider structure (MIT), with the bar track from Bencho's Wake Slider (MIT).
export function CardSizeSlider({ value, onChange, onCommit }: {
  value: number;
  onChange: (value: number) => void;
  onCommit: (value: number) => void;
}) {
  const min = 200;
  const step = 20;
  const count = 9;
  const lit = Math.round((value - min) / step);
  return (
    <Slider.Root
      className="wake-slider"
      data-slot="slider"
      min={min}
      max={min + step * (count - 1)}
      step={step}
      value={[value]}
      onValueChange={([next]) => onChange(next)}
      onValueCommit={([next]) => onCommit(next)}
    >
      <Slider.Track data-slot="slider-track" className="wks-track" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <span key={index} className="wks-bar" data-on={index <= lit ? "" : undefined} />
        ))}
      </Slider.Track>
      <Slider.Thumb data-slot="slider-thumb" className="wake-thumb"
        aria-label="Library card size" aria-valuetext={value + " pixels"} />
    </Slider.Root>
  );
}
