import {cva} from "class-variance-authority";

export const ButtonVariants = cva(
    "relative w-full leading-tight w-full disabled:opacity-50 disabled:cursor-not-allowed outline-none transition-all duration-300",
    {
        variants: {
            color: {
                default:
                    "theme-bg-color text-white",
                danger:
                    "red-bg-color text-white  ",
                success:
                    "green-bg-color text-white  ",
                mutedContrast:
                    "border border-muted-200 bg-muted-100 dark:border-muted-800 dark:bg-muted-900 text-muted-600 dark:text-muted-300 dark:placeholder:text-muted-700 dark:hover:enabled:border-muted-700 placeholder:text-muted-400/60 hover:enabled:border-muted-300 focus-visible:border-muted-300 focus-visible:outline-none focus-visible:shadow-lg focus-visible:shadow-muted-300/30 dark:focus-visible:shadow-muted-900/20",
            },
            shape: {
                straight: "",
                "rounded-sm": "rounded-sm",
                rounded: "rounded-md",
                smooth: "rounded-lg",
                curved: "rounded-xl",
                full: "rounded-full",
            },
            size: {
                sm: "h-8 py-2 px-2 text-xs",
                md: "h-full px-3 text-sm",
                lg: "h-12 py-2 px-2 text-base",
            },
        },
        defaultVariants: {
            shape: "smooth",
            color: "default",
            size: "md",
        },
    }
)