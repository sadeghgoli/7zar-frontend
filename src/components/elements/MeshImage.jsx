"use client";
import {useEffect, useState} from "react";
import Skeleton from "react-loading-skeleton";

const MeshImage = ({
                       src,
                       alt,
                       fill,
                       width,
                       height,
                       className,
                       transparent,
                       ...props
                   }) => {
    const [imgSrc, setImageSrc] = useState(src)

    useEffect(() => {
        if (src) {
            setImageSrc(src)
        } else if (!transparent) {
            setImageSrc(
                src?.includes("uploads/avatar") || src?.includes("uploads/users")
                    ? "/img/avatars/placeholders.webp"
                    : "/img/placeholder.svg"
            )
        }
    }, []);
    const imageProps = {...props, width, height, className}
    if (!imgSrc && transparent)
        return <Skeleton width={width} height={height} baseColor={'#f7fafc'} highlightColor={"#edf2f7"}></Skeleton>

    return <img src={imgSrc}  alt={alt} {...imageProps}/>

}

export default MeshImage