import Form from "next/form";

/**
 * The address box. It is a plain GET form, so the result page has an address
 * of its own that can be shared, and the form works before any script loads.
 */
export function UrlForm({
  tone,
  defaultValue,
  id = "url",
}: {
  tone: "on-green" | "on-white";
  defaultValue?: string;
  id?: string;
}) {
  const onGreen = tone === "on-green";
  return (
    <Form action="/check" className="w-full">
      <label
        htmlFor={id}
        className={`block text-base font-bold ${onGreen ? "text-white" : "text-ink"}`}
      >
        Address of the page where customers sign up
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:gap-0">
        <input
          id={id}
          name="url"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={defaultValue}
          placeholder="yoursite.com/pricing"
          className={`h-16 min-w-0 flex-1 border-[3px] bg-white px-4 text-xl text-ink placeholder:text-quiet/70 ${
            onGreen ? "border-white" : "border-ink"
          }`}
        />
        <button
          type="submit"
          className={`h-16 shrink-0 cursor-pointer border-[3px] px-7 text-xl font-extrabold ${
            onGreen
              ? "border-ink bg-ink text-white hover:bg-white hover:text-ink sm:border-l-0"
              : "border-ink bg-ink text-white hover:bg-exit hover:border-exit sm:border-l-0"
          }`}
        >
          Check this page
        </button>
      </div>
    </Form>
  );
}
