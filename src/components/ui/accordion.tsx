import * as React from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

function Accordion({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" className={cn("accordion-root", className)} {...props} />;
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn("accordion-item", className)} {...props} />;
}

function AccordionHeader({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Header>) {
  return <AccordionPrimitive.Header data-slot="accordion-header" className={cn("accordion-header", className)} {...props} />;
}

function AccordionTrigger({ children, className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Trigger data-slot="accordion-trigger" className={cn("accordion-trigger", className)} {...props}>
      <span>{children}</span>
      <ChevronDown aria-hidden="true" className="accordion-chevron" size={18} />
    </AccordionPrimitive.Trigger>
  );
}

function AccordionPanel({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Panel>) {
  return <AccordionPrimitive.Panel data-slot="accordion-panel" className={cn("accordion-panel", className)} {...props} />;
}

export { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel };
