import Link from "next/link";
import {ButtonVariants} from "@/components/elements/variants/button-variants";

export const Button = ({isLink,link = null,type = null,children,size,color,shape,classes,onClick,disabled,...props}) => {
    return (
        <div>
            {
                isLink ?
                    <Link href={link} className={ButtonVariants({
                        size,
                        color,
                        shape,
                        className: `${classes}`
                    })}>
                        {children}
                    </Link>
                    :
                    <button type={type} className={ButtonVariants({
                        size,
                        color,
                        shape,
                        className:`${classes}`
                    })} onClick={onClick} disabled={disabled} {...props}>
                        {children}
                    </button>
            }
        </div>
    );
};