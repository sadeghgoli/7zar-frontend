import {InputVariants} from "@/components/elements/variants/input-variants";

const Input = ({
    label,
    size = "md",
    color = "default",
    shape = "smooth",
    placeholder,
    type = "text",
    value,
    onChange,
    classes,
    ...props
}) => {
    return (
        <>
            {
            !!label && (
                    <label className="text-muted-400">
                        {label}
                    </label>
                )
            }
            <div className="w-full">
                <input type={type}
                className={`${InputVariants({
                    size,
                    color,
                    shape,
                    className:`peer`
                })} ${classes ? classes : ''} relative `}
                       placeholder={placeholder}
                       value={value}
                       onChange={onChange}
                       {...props}
                />
            </div>
        </>
    )
}


export default Input