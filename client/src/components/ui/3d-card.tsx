import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hover3d?: boolean;
  glowEffect?: boolean;
  neonBorder?: boolean;
}

export const Card3D = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, hover3d = true, glowEffect = false, neonBorder = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-xl transition-all duration-300",
          hover3d && "card-3d",
          glowEffect && "hover:animate-glow",
          neonBorder && "neon-border",
          "glass-effect",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card3D.displayName = "Card3D";

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glowText?: boolean;
}

export const CardHeader3D = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, children, glowText = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col space-y-1.5 p-6",
          glowText && "glow-text",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardHeader3D.displayName = "CardHeader3D";

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  gradient?: boolean;
  neonPulse?: boolean;
}

export const CardTitle3D = React.forwardRef<HTMLParagraphElement, CardTitleProps>(
  ({ className, children, gradient = false, neonPulse = false, ...props }, ref) => {
    return (
      <h3
        ref={ref}
        className={cn(
          "text-2xl font-orbitron font-bold leading-none tracking-tight",
          gradient && "bg-gradient-to-r from-neon-orange via-electric-blue to-neon-green bg-clip-text text-transparent",
          neonPulse && "animate-pulse-neon",
          className
        )}
        {...props}
      >
        {children}
      </h3>
    );
  }
);
CardTitle3D.displayName = "CardTitle3D";

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const CardContent3D = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("p-6 pt-0", className)} {...props}>
        {children}
      </div>
    );
  }
);
CardContent3D.displayName = "CardContent3D";

interface CardFloatingProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  floatAnimation?: boolean;
}

export const CardFloating = React.forwardRef<HTMLDivElement, CardFloatingProps>(
  ({ className, children, floatAnimation = true, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "relative rounded-xl glass-effect neon-border transition-all duration-300",
          floatAnimation && "animate-float",
          "hover:scale-105 cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
CardFloating.displayName = "CardFloating";

// Export individual components and main Card3D
export { Card3D as default };
