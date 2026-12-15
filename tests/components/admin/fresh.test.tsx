import { fireEvent, render, screen } from "@testing-library/react";
import { Activity, useState } from "react";
import { expect, it } from "vitest";
import { Fresh, useFormSaved } from "@/components/admin/Fresh";

function Box({ start }: { start: string }) {
  const done = useFormSaved();
  const [v, setV] = useState(start);
  return <><input aria-label="box" value={v} onChange={(e) => setV(e.target.value)} /><button onClick={done}>save</button></>;
}
const page = (shown: boolean, start = "a") => <Activity mode={shown ? "visible" : "hidden"}><Fresh version={start}><Box start={start} /></Fresh></Activity>;
const box = () => screen.getByLabelText("box");

it("keeps a half-typed form when its page is left and opened again, and empties a saved one", async () => {
  const { rerender } = render(page(true));
  fireEvent.change(box(), { target: { value: "typed" } });
  rerender(page(false));
  rerender(page(true));
  expect(box()).toHaveValue("typed");
  fireEvent.click(screen.getByText("save"));
  expect(box()).toHaveValue("typed");
  rerender(page(false));
  rerender(page(true));
  expect(box()).toHaveValue("a");
  rerender(page(true, "newer"));
  expect(box()).toHaveValue("newer");
});
