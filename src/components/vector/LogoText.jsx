import {useMemo} from "react";
import MeshImage from "@/components/elements/MeshImage";
import 'react-loading-skeleton/dist/skeleton.css'

const LogoText = () => {
    const fullLogoSrc = useMemo(() => {
        return "/img/dummy/logo.png"
    })
    return (
        <div>
            <MeshImage
            alt="7zar logo"
            // width={200}
            width={60}
            height={60}
            src={fullLogoSrc}
            transparent
            />
        </div>
    )
}

export default LogoText