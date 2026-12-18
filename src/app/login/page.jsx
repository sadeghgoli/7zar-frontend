import Layout from "@/layouts/Nav";
import LoginForm from "@/components/custom/forms/LoginForm";

export default function Page() {
	return (
		<Layout>
			<div className="py-16 px-4">
				<LoginForm />
			</div>
		</Layout>
	);
}