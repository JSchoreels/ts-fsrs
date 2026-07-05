import {
  CLAMP_PARAMETERS,
  default_enable_fuzz,
  default_enable_short_term,
  default_learning_steps,
  default_maximum_interval,
  default_relearning_steps,
  default_request_retention,
  default_w,
  FSRS5_DEFAULT_DECAY,
  FSRS7_PARAM_LEN,
  LEGACY_FSRS7_PREVIEW_PARAM_LEN,
  W17_W18_Ceiling,
} from './constant'
import { TypeConvert } from './convert'
import { clamp } from './help'
import { type Card, type DateInput, type FSRSParameters, State } from './models'

export const clipParameters = (
  parameters: number[],
  numRelearningSteps: number,
  enableShortTerm: boolean = default_enable_short_term
) => {
  if (parameters.length === FSRS7_PARAM_LEN) {
    return clipFsrs7Parameters(parameters)
  }
  if (parameters.length === LEGACY_FSRS7_PREVIEW_PARAM_LEN) {
    return clipLegacyFsrs7PreviewParameters(parameters)
  }
  let w17_w18_ceiling = W17_W18_Ceiling
  if (Math.max(0, numRelearningSteps) > 1) {
    // PLS = w11 * D ^ -w12 * [(S + 1) ^ w13 - 1] * e ^ (w14 * (1 - R))
    // PLS * e ^ (num_relearning_steps * w17 * w18) should be <= S
    // Given D = 1, R = 0.7, S = 1, PLS is equal to w11 * (2 ^ w13 - 1) * e ^ (w14 * 0.3)
    // So num_relearning_steps * w17 * w18 + ln(w11) + ln(2 ^ w13 - 1) + w14 * 0.3 should be <= ln(1)
    // => num_relearning_steps * w17 * w18 <= - ln(w11) - ln(2 ^ w13 - 1) - w14 * 0.3
    // => w17 * w18 <= -[ln(w11) + ln(2 ^ w13 - 1) + w14 * 0.3] / num_relearning_steps
    const value =
      -(
        Math.log(parameters[11]) +
        Math.log(Math.pow(2.0, parameters[13]) - 1.0) +
        parameters[14] * 0.3
      ) / numRelearningSteps

    w17_w18_ceiling = clamp(+value.toFixed(8), 0.01, 2.0)
  }
  const clip = CLAMP_PARAMETERS(w17_w18_ceiling, enableShortTerm).slice(
    0,
    parameters.length
  )
  return clip.map(([min, max], index) =>
    clamp(parameters[index] || 0, min, max)
  )
}

const clipFsrs7Parameters = (parameters: number[]) => {
  const w = [...parameters]
  w[0] = clamp(w[0], 0.0001, 50.0)
  w[1] = clamp(w[1], w[0], 100.0)
  w[2] = clamp(w[2], w[1], 100.0)
  w[3] = clamp(w[3], w[2], 100.0)

  w[4] = clamp(w[4], 1.0, 10.0)
  w[5] = clamp(w[5], 0.001, 4.0)
  w[6] = clamp(w[6], 0.1, 4.0)

  w[7] = clamp(w[7], 0.0, 4.0)
  w[8] = clamp(w[8], 0.0, 1.2)
  w[9] = clamp(w[9], 0.3, 3.0)
  w[10] = clamp(w[10], 0.01, 1.5)
  w[11] = clamp(w[11], 0.1, 1.0)
  w[12] = clamp(w[12], 0.0, 3.5)
  w[13] = clamp(w[13], 0.0, 1.0)
  w[14] = clamp(w[14], 1.0, 7.0)

  w[15] = clamp(w[15], 0.0, 4.0)
  w[16] = clamp(w[16], 0.0, 2.0)
  w[17] = clamp(w[17], 0.5, 6.0)
  w[18] = clamp(w[18], 0.001, 1.5)
  w[19] = clamp(w[19], 0.001, 1.0)
  w[20] = clamp(w[20], 0.0, 5.0)
  w[21] = clamp(w[21], 0.0, 1.0)
  w[22] = clamp(w[22], 1.0, 7.0)

  w[23] = clamp(w[23], 0.01, 0.25)
  w[24] = clamp(w[24], 0.01, 0.95)
  w[25] = clamp(w[25], 0.2, 0.85)
  w[26] = clamp(w[26], w[25], 0.99)
  w[27] = clamp(w[27], 0.01, 1.0)
  w[28] = clamp(w[28], 0.1, 1.0)
  w[29] = clamp(w[29], 0.0, 0.9)
  w[30] = clamp(w[30], 0.1, 1.1)
  w[31] = clamp(w[31], 0.0, 1.0)
  w[32] = clamp(w[32], 0.0, 0.6)
  w[33] = clamp(w[33], 0.0, 0.6)
  return w
}

const clipLegacyFsrs7PreviewParameters = (parameters: number[]) => {
  const w = [...parameters]
  w[0] = clamp(w[0], 0.001, 50.0)
  w[1] = clamp(w[1], w[0], 100.0)
  w[2] = clamp(w[2], w[1], 100.0)
  w[3] = clamp(w[3], w[2], 100.0)

  w[4] = clamp(w[4], 1.0, 10.0)
  w[5] = clamp(w[5], 0.001, 4.0)
  w[6] = clamp(w[6], 0.1, 4.0)

  w[7] = clamp(w[7], 0.0, 4.0)
  w[8] = clamp(w[8], 0.0, 1.2)
  w[9] = clamp(w[9], 0.3, 3.0)
  w[10] = clamp(w[10], 0.01, 1.5)
  w[11] = clamp(w[11], 0.001, 0.9)
  w[12] = clamp(w[12], 0.1, 1.0)
  w[13] = clamp(w[13], 0.0, 3.5)
  w[14] = clamp(w[14], 0.0, 1.0)
  w[15] = clamp(w[15], 1.0, 7.0)

  w[16] = clamp(w[16], 0.0, 4.0)
  w[17] = clamp(w[17], 0.0, 2.0)
  w[18] = clamp(w[18], 0.5, 6.0)
  w[19] = clamp(w[19], 0.001, 1.5)
  w[20] = clamp(w[20], 0.001, 2.0)
  w[21] = clamp(w[21], 0.001, 1.0)
  w[22] = clamp(w[22], 0.0, 5.0)
  w[23] = clamp(w[23], 0.0, 1.0)
  w[24] = clamp(w[24], 1.0, 7.0)

  w[25] = clamp(w[25], 2.5, 15.0)
  w[26] = clamp(w[26], 0.0, 1.0)

  w[27] = clamp(w[27], 0.01, 0.25)
  w[28] = clamp(w[28], w[27], 0.95)
  w[29] = clamp(w[29], 0.5, 0.85)
  w[30] = clamp(w[30], w[29], 0.99)
  w[31] = clamp(w[31], 0.01, 1.0)
  w[32] = clamp(w[32], 0.1, 1.0)
  w[33] = clamp(w[33], 0.0, 0.9)
  w[34] = clamp(w[34], 0.1, 1.1)
  return w
}

/**
 * @returns The input if the parameters are valid, throws if they are invalid
 * @example
 * try {
 *   generatorParameters({
 *     w: checkParameters([0.40255])
 *   });
 * } catch (e: any) {
 *   alert(e);
 * }
 */
export const checkParameters = (parameters: number[] | readonly number[]) => {
  const invalid = parameters.find(
    (param) => !Number.isFinite(param) && !Number.isNaN(param)
  )
  if (invalid !== undefined) {
    throw Error(`Non-finite or NaN value in parameters ${parameters}`)
  } else if (![17, 19, 21, 34, 35].includes(parameters.length)) {
    throw Error(
      `Invalid parameter length: ${parameters.length}. Must be 17, 19, 21, 34 or legacy 35 for FSRSv4, 5, 6 and 7 respectively.`
    )
  }
  return parameters
}

export const migrateParameters = (
  parameters?: number[] | readonly number[],
  numRelearningSteps: number = 0,
  enableShortTerm: boolean = default_enable_short_term
) => {
  if (parameters === undefined) {
    return [...default_w]
  }
  switch (parameters.length) {
    case 34:
    case 35:
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      )
    case 21:
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      )
    case 19:
      console.debug('[FSRS-6]auto fill w from 19 to 21 length')
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      ).concat([0.0, FSRS5_DEFAULT_DECAY])
    case 17: {
      const w = clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      )
      w[4] = +(w[5] * 2.0 + w[4]).toFixed(8)
      w[5] = +(Math.log(w[5] * 3.0 + 1.0) / 3.0).toFixed(8)
      w[6] = +(w[6] + 0.5).toFixed(8)
      console.debug('[FSRS-6]auto fill w from 17 to 21 length')
      return w.concat([0.0, 0.0, 0.0, FSRS5_DEFAULT_DECAY])
    }
    default:
      // To throw use "checkParameters"
      // ref: https://github.com/open-spaced-repetition/ts-fsrs/pull/174#discussion_r2070436201
      console.warn('[FSRS]Invalid parameters length, using default parameters')
      return [...default_w]
  }
}

export const generatorParameters = (
  props?: Partial<FSRSParameters>
): FSRSParameters => {
  const learning_steps = Array.isArray(props?.learning_steps)
    ? props!.learning_steps
    : default_learning_steps
  const relearning_steps = Array.isArray(props?.relearning_steps)
    ? props!.relearning_steps
    : default_relearning_steps
  const enable_short_term =
    props?.enable_short_term ?? default_enable_short_term
  const w = migrateParameters(
    props?.w,
    relearning_steps.length,
    enable_short_term
  )

  return {
    request_retention: props?.request_retention || default_request_retention,
    maximum_interval: props?.maximum_interval || default_maximum_interval,
    w: w,
    enable_fuzz: props?.enable_fuzz ?? default_enable_fuzz,
    enable_short_term: enable_short_term,
    learning_steps: learning_steps,
    relearning_steps: relearning_steps,
  } satisfies FSRSParameters
}

/**
 * Create an empty card
 * @param now Current time
 * @param afterHandler Convert the result to another type. (Optional)
 * @example
 * ```typescript
 * const card: Card = createEmptyCard(new Date());
 * ```
 * @example
 * ```typescript
 * interface CardUnChecked
 *   extends Omit<Card, "due" | "last_review" | "state"> {
 *   cid: string;
 *   due: Date | number;
 *   last_review: Date | null | number;
 *   state: StateType;
 * }
 *
 * function cardAfterHandler(card: Card) {
 *      return {
 *       ...card,
 *       cid: "test001",
 *       state: State[card.state],
 *       last_review: card.last_review ?? null,
 *     } as CardUnChecked;
 * }
 *
 * const card: CardUnChecked = createEmptyCard(new Date(), cardAfterHandler);
 * ```
 */
export function createEmptyCard<R = Card>(
  now?: DateInput,
  afterHandler?: (card: Card) => R
): R {
  const emptyCard: Card = {
    due: now ? TypeConvert.time(now) : new Date(),
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: 0,
    lapses: 0,
    learning_steps: 0,
    state: State.New,
    last_review: undefined,
  }
  if (afterHandler && typeof afterHandler === 'function') {
    return afterHandler(emptyCard)
  } else {
    return emptyCard as R
  }
}
