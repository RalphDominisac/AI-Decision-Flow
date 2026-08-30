import FlowCanvas from "../components/flow/FlowCanvas";

export default function Home() {
  return (
    <main className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800">AI Decision Flow</h1>
        <p className="text-slate-500">
          Visual workflow builder powered by Inngest and OpenRouter
        </p>
      </div>

      {/* Mount our interactive React Flow canvas here */}
      <FlowCanvas />
    </main>
  );
}
