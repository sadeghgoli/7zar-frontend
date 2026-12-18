const Title = ({type, children, classes}) => {
    return (
        <div>
            {
                type == 'h1' &&
                <h1 className={`${classes}`}>{children}</h1>
            }

            {
                type == 'h2' &&
                <h2 className={`${classes}`}>{children}</h2>
            }
        </div>
    )
}

export default Title