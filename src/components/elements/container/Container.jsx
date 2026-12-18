
const Container = ({children,classes= null}) => {
    return (
        <div className={`max-w-7xl mx-auto ${classes}`}>
            {children}
        </div>
    )
}

export default Container