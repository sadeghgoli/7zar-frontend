import Layout from "@/layouts/Nav";
import LoginForm from "@/components/custom/forms/LoginForm";

export default function Page() {
	return (
		<Layout>
			<div className="sz-auth-wrap">
				<LoginForm />
			</div>
		</Layout>
	);
}