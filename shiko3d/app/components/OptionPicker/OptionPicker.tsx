import { useId } from "react";
import type { CSSProperties } from "react";
import type { ProductOption } from "~/data/products";
import { radii } from "~/config/theme";
import { MediaFrame } from "~/components/MediaFrame/MediaFrame";
import { Price } from "~/components/Price/Price";
import { Squircle } from "~/components/Squircle/Squircle";
import "./OptionPicker.css";

/** What a "box" choice shows: its photos and (optionally) its price. */
export type ChoicePreview = { images: string[]; price?: number; compareAt?: number };

export type OptionPickerProps = {
  option: ProductOption;
  value: string;
  onChange: (choiceId: string) => void;
  /** For "box" options: photos and price per choice id. */
  previews?: Record<string, ChoicePreview>;
};

/**
 * One option (Color, Style...) as a group of radio buttons: round swatches for
 * colors, text pills for styles, photo boxes for "box". Real radios underneath,
 * so arrow keys work.
 */
export function OptionPicker({ option, value, onChange, previews }: OptionPickerProps) {
  const name = `opt-${useId()}`;
  const current = option.choices.find((c) => c.id === value);

  return (
    <fieldset className={`opick opick--${option.kind}`}>
      <legend className="opick__legend">
        {option.label}
        {current && option.kind !== "style" && <span className="opick__current">{current.name}</span>}
      </legend>
      <div className="opick__choices">
        {option.choices.map((choice) =>
          option.kind === "box" ? (
            <BoxChoice
              key={choice.id}
              name={name}
              id={choice.id}
              label={choice.name}
              checked={choice.id === value}
              onChange={() => onChange(choice.id)}
              preview={previews?.[choice.id]}
            />
          ) : (
          <label
            key={choice.id}
            className="opick__choice"
            title={choice.name}
            style={choice.swatch ? ({ "--swatch": choice.swatch } as CSSProperties) : undefined}
          >
            <input
              className="opick__input"
              type="radio"
              name={name}
              value={choice.id}
              checked={choice.id === value}
              onChange={() => onChange(choice.id)}
            />
            {option.kind === "color" ? (
              <>
                <span className="opick__swatch" aria-hidden="true" />
                <span className="opick__sr">{choice.name}</span>
              </>
            ) : (
              <Squircle as="span" className="opick__pill" radius={radii.pill}>
                {choice.name}
              </Squircle>
            )}
          </label>
          ),
        )}
      </div>
    </fieldset>
  );
}

type BoxChoiceProps = {
  name: string;
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
  preview?: ChoicePreview;
};

/** A photo box showing the choice's cover photo. */
function BoxChoice({ name, id, label, checked, onChange, preview }: BoxChoiceProps) {
  return (
    <label className="opick__choice opick__choice--box">
      <input
        className="opick__input"
        type="radio"
        name={name}
        value={id}
        checked={checked}
        onChange={onChange}
      />
      <Squircle as="span" className="opick__box" radius={radii.md}>
        <MediaFrame
          as="span"
          className="opick__thumb"
          src={preview?.images[0]}
          alt=""
          seed={id}
          radius={radii.sm}
          fit="cover"
          sizes="(max-width: 720px) 30vw, 125px"
        />
        <span className="opick__boxname">{label}</span>
        {preview?.price !== undefined && <Price className="opick__boxprice" price={preview.price} compareAt={preview.compareAt} />}
      </Squircle>
    </label>
  );
}
