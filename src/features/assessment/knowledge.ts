import type { Field, Question } from './types';
import { integer as int, shuffle, type Random as R } from './random';
function numeric(id: string, prompt: string, expected: number, explanation: string): Question {
  return { id, prompt, fields: [{ label: 'Answer', expected: String(expected), format: 'number' }], explanation };
}
function choice(id: string, prompt: string, answer: string, others: string[], explanation: string, r: R): Question {
  const options = [answer, ...others],
    at = int(r, 0, options.length - 1);
  [options[0], options[at]] = [options[at], options[0]];
  return { id, prompt, options, correct: [at], explanation };
}
export function originalMathematics(r: R): Question[] {
  const x = int(r, 3, 12),
    y = int(r, 2, 8),
    price = int(r, 10, 30) * 10,
    percent = int(r, 1, 4) * 10,
    speed = int(r, 5, 10) * 10,
    minutes = int(r, 3, 8) * 10,
    workers = int(r, 2, 5),
    hours = int(r, 3, 8),
    red = int(r, 2, 6),
    blue = int(r, 2, 6),
    angle = int(r, 10, 40),
    p = int(r, 1, 8),
    q = int(r, 2, 9);
  return [
    numeric('math-1', `Solve for x: ${y}x + ${x} = ${y * x + x}.`, x, `Subtract ${x}, then divide by ${y}.`),
    numeric(
      'math-2',
      `An item costs ${price}. Its price is reduced by ${percent}%. What is the new price?`,
      (price * (100 - percent)) / 100,
      `${price} × ${(100 - percent) / 100}.`,
    ),
    numeric(
      'math-3',
      `A vehicle travels at ${speed} km/h for ${minutes} minutes. How far does it travel in km? Round to two decimal places.`,
      Math.round(((speed * minutes) / 60) * 100) / 100,
      'Distance = speed × time in hours. Round to two decimal places.',
    ),
    numeric(
      'math-4',
      `${workers} identical machines finish a job in ${hours * 2} hours. How many hours would ${workers * 2} machines need at the same rate?`,
      hours,
      'Twice as many machines take half the time.',
    ),
    choice(
      'math-5',
      `A bag holds ${red} red and ${blue} blue counters. What is the probability of selecting a red counter?`,
      `${red}/${red + blue}`,
      [`${red - 1}/${red + blue}`, `${red + 1}/${red + blue}`, `${red}/${red + blue + 1}`],
      'Favourable outcomes divided by all equally likely outcomes.',
      r,
    ),
    numeric(
      'math-6',
      `Find the next term: ${x}, ${x + y}, ${x + 2 * y}, ${x + 3 * y}, …`,
      x + 4 * y,
      `Add ${y} each time.`,
    ),
    numeric(
      'math-7',
      `A triangle has angles ${angle}° and ${angle + 20}°. Find its third angle in degrees.`,
      160 - 2 * angle,
      'The angles in a triangle sum to 180°.',
    ),
    numeric(
      'math-8',
      `How many seconds are in ${x} minutes ${y * 5} seconds?`,
      x * 60 + y * 5,
      `${x} × 60 + ${y * 5}.`,
    ),
    choice(
      'math-9',
      'All gliders in a hangar are white. Some aircraft in the hangar are gliders. Which statement must be true?',
      'Some aircraft in the hangar are white.',
      ['All white aircraft are gliders.', 'No powered aircraft are white.', 'All aircraft in the hangar are gliders.'],
      'The aircraft known to be gliders must also be white.',
      r,
    ),
    {
      id: 'math-10',
      prompt: `Solve over the real numbers: (x² + ${q}x)² − ${p * (p + q)}(x² + ${q}x) = 0. Select one answer for each part.`,
      fields: [
        {
          label: 'Smallest root',
          expected: String(-p - q),
          format: 'number',
          options: [String(-p), String(-p - q), String(p), String(p + q)],
        },
        { label: 'Number of distinct real roots', expected: '4', format: 'number', options: ['1', '2', '3', '4'] },
        {
          label: 'Sum of all roots',
          expected: String(-2 * q),
          format: 'number',
          options: [String(2 * q), '0', String(-2 * q), String(q)],
        },
      ],
      explanation: `Let u = x² + ${q}x. Then u(u − ${p * (p + q)}) = 0. The roots are 0, ${-q}, ${p}, ${-p - q}; their sum is ${-2 * q}.`,
    },
    {
      id: 'math-11',
      prompt: `A rectangle has perimeter ${2 * (x + y)} cm and length ${x} cm. Select one answer for each part.`,
      fields: [
        {
          label: 'Width (cm)',
          expected: String(y),
          format: 'number',
          options: [String(y + 2), String(y), String(y + 1), String(y + 3)],
        },
        {
          label: 'Area (cm²)',
          expected: String(x * y),
          format: 'number',
          options: [String(x * y + 5), String(x * y + 10), String(x * y), String(x * y + 15)],
        },
        {
          label: 'Perimeter after both dimensions double (cm)',
          expected: String(4 * (x + y)),
          format: 'number',
          options: [String(4 * (x + y)), String(2 * (x + y)), String(8 * (x + y)), String(x + y)],
        },
      ],
      explanation: `Width = perimeter / 2 − length = ${y}; area = ${x * y}; doubling all lengths doubles the perimeter.`,
    },
  ];
}
export function originalPhysics(r: R): Question[] {
  const m = int(r, 2, 8),
    a = int(r, 2, 6),
    v = int(r, 3, 9),
    t = int(r, 2, 8),
    f = int(r, 1, 5) * 60,
    ratio = int(r, 2, 5),
    h = int(r, 2, 7),
    area = int(r, 2, 8),
    voltage = int(r, 2, 8) * 6,
    resistance = int(r, 2, 6),
    density = int(r, 2, 8) * 100,
    volume = int(r, 2, 6);
  const round = (n: number) => Math.round(n * 100) / 100;
  const vector = numeric(
    'physics-6',
    `A ${f} N force is directed 30° above the horizontal. Find its upward component in N.`,
    f / 2,
    'Fy = F sin(30°) = F / 2.',
  );
  vector.diagram = { type: 'vector', values: [f, 30] };
  const lever = choice(
    'physics-7',
    `A ${f} N load acts downwards ${2} m to the left of a pivot. What force ${ratio * 2} m to the right balances it?`,
    `${f / ratio} N downwards`,
    [`${f / ratio} N upwards`, `${f * ratio} N downwards`, `${f} N upwards`],
    `Balance moments: ${f} × 2 = force × ${ratio * 2}. Downwards on the opposite side gives the opposing moment.`,
    r,
  );
  lever.diagram = { type: 'lever', values: [f, 2, ratio * 2] };
  const incline = numeric(
    'physics-15',
    `A ${m} kg block slides on a frictionless 30° slope. Take g = 10 m/s². What is the force down the slope in N?`,
    m * 5,
    'Force parallel to the slope = mg sin(30°) = mg/2.',
  );
  incline.diagram = { type: 'incline', values: [m, 30] };
  return [
    numeric('physics-1', `A ${m} kg object accelerates at ${a} m/s². Find the net force in N.`, m * a, 'F = ma.'),
    numeric(
      'physics-2',
      `An object travels at a constant ${v} m/s for ${t} s. Find the distance in m.`,
      v * t,
      'Distance = speed × time.',
    ),
    numeric(
      'physics-3',
      `A speed increases from ${v} m/s to ${v + a * t} m/s in ${t} s. Find the acceleration in m/s².`,
      a,
      'Acceleration = change in velocity / time.',
    ),
    numeric(
      'physics-4',
      `Find the kinetic energy in J of a ${m * 2} kg object moving at ${v} m/s.`,
      m * v * v,
      'Kinetic energy = ½mv².',
    ),
    numeric(
      'physics-5',
      `A ${m} kg mass rises by ${h} m. Take g = 10 m/s². Find the increase in potential energy in J.`,
      m * 10 * h,
      'Potential energy change = mgh.',
    ),
    vector,
    lever,
    numeric(
      'physics-8',
      `A force of ${f} N acts normally on ${area} m². Find the pressure in Pa, rounded to two decimal places.`,
      round(f / area),
      'Pressure = force / area.',
    ),
    numeric(
      'physics-9',
      `A resistor of ${resistance} Ω has ${voltage} V across it. Find the current in A, rounded to two decimal places.`,
      round(voltage / resistance),
      'Ohm’s law: I = V/R.',
    ),
    numeric(
      'physics-10',
      `A device uses ${voltage} V and draws ${m} A. Find its power in W.`,
      voltage * m,
      'Electrical power = voltage × current.',
    ),
    numeric(
      'physics-11',
      `A material has density ${density} kg/m³. Find the mass of ${volume} m³ in kg.`,
      density * volume,
      'Mass = density × volume.',
    ),
    choice(
      'physics-12',
      'Which quantity is a vector?',
      'Velocity',
      ['Mass', 'Temperature', 'Energy'],
      'Velocity has magnitude and direction.',
      r,
    ),
    numeric(
      'physics-13',
      `A constant ${f} N force moves an object ${h} m in the force’s direction. Find the work in J.`,
      f * h,
      'Work = force × displacement in the force direction.',
    ),
    numeric(
      'physics-14',
      `A ${m * 100} kg vehicle accelerates from ${v} m/s to ${v + a * t} m/s in ${t} s. Find the net force in N.`,
      m * 100 * a,
      'F = m × (final velocity − initial velocity) / time.',
    ),
    incline,
  ];
}

function part(label: string, value: number, others: number[]): Field {
  return { label, format: 'number', expected: String(value), options: [value, ...others].map(String) };
}

// Each column has a fixed role (e.g. a diagram or three independently scored parts).
function mix(original: Question[], first: Question[], second: Question[], r: R) {
  const sources = shuffle(
    original.map((_, i) => [first, second, original][i % 3]),
    r,
  );
  return sources.map((source, i) => {
    const q = source[i];
    q.fields?.forEach((field) => {
      if (field.options) field.options = shuffle(field.options, r);
    });
    return q;
  });
}

function digitProblem(digits: string, largest: boolean): Question {
  const candidates: number[] = [];
  for (let i = 0; i < digits.length - 2; i++)
    for (let j = i + 1; j < digits.length - 1; j++)
      for (let k = j + 1; k < digits.length; k++) {
        const n = Number(digits[i] + digits[j] + digits[k]);
        if (n % 2 === (largest ? 0 : 1)) candidates.push(n);
      }
  const answer = largest ? Math.max(...candidates) : Math.min(...candidates);
  return numeric(
    largest ? 'largest-even' : 'smallest-odd',
    `Delete three digits from ${digits} without changing the order. What is the ${largest ? 'greatest even' : 'smallest odd'} three-digit number you can leave?`,
    answer,
    `Reserve an ${largest ? 'even' : 'odd'} final digit. Optimise the hundreds digit first, then the tens digit. The best valid selection is ${answer}.`,
  );
}

export function mathsVariants(r: R): [Question[], Question[]] {
  const a = int(r, 3, 8),
    b = int(r, 3, 6),
    x = int(r, 4, 12),
    n = int(r, 11, 19);
  const digits = shuffle('123456789'.split(''), r).slice(0, 6);
  // Keep both parities available for the final digit, including with a constant RNG.
  if (!digits.slice(2).some((d) => Number(d) % 2 === 0))
    digits[5] = ['2', '4', '6', '8'].find((d) => !digits.includes(d))!;
  if (!digits.slice(2).some((d) => Number(d) % 2 === 1))
    digits[5] = ['1', '3', '5', '7', '9'].find((d) => !digits.includes(d))!;
  const low = a,
    high = a + b,
    product = low * high,
    sum = low + high;
  const quartic = (sign: number): Question => {
    const k = x * (x + b),
      op = sign === 1 ? '+' : '−';
    const roots = sign === 1 ? [-x - b, 1 - b, -1, x] : [-x, 1, b - 1, x + b];
    return {
      id: sign === 1 ? 'quartic-factor' : 'quartic-shift',
      prompt: `Solve (x² ${op} ${b}x)² − ${k - (b - 1)}(x² ${op} ${b}x) = ${(b - 1) * k} sin(90°) for integer x. Use u = x² ${op} ${b}x.`,
      fields: [
        part('Greater solution for u', k, [k - (b - 1), k + (b - 1), 1 - b]),
        part('Number of quadratic equations for x after substitution', 2, [1, 3, 4]),
        part('Sum of all distinct integer solutions for x', -2 * sign * b, [0, 2 * sign * b, -sign * b]),
      ],
      explanation: `(u − ${k})(u + ${b - 1}) = 0. Solve u = ${k} and u = ${1 - b} separately. The roots are ${roots.join(', ')}, with sum ${-2 * sign * b}.`,
    };
  };
  const domain = (inside: boolean): Question => ({
    id: inside ? 'domain-inside' : 'domain-outside',
    prompt: `Find the real domain of √(${inside ? '−x² + ' + sum + 'x − ' + product : 'x² − ' + sum + 'x + ' + product}).`,
    fields: [
      part('Lower boundary point', low, [-low, high, -high]),
      part('Upper boundary point', high, [low, -low, -high]),
      {
        label: 'Domain',
        format: 'text',
        expected: inside ? 'Between the roots, including both' : 'Outside the roots, including both',
        options: [
          'Between the roots, including both',
          'Outside the roots, including both',
          'Between the roots, excluding both',
          'Outside the roots, excluding both',
        ],
      },
    ],
    explanation: `The radicand factors as ${inside ? '−' : ''}(x − ${low})(x − ${high}). It must be non-negative, so ${inside ? low + ' ≤ x ≤ ' + high : 'x ≤ ' + low + ' or x ≥ ' + high}. A square root of zero is defined.`,
  });
  const algebra = (reverse: boolean) => {
    const c = 2 * a + 4 * b + 3,
      d = a * a - 2 * b * b;
    const expression = (coeff: number, constant: number) =>
      `${coeff}x ${constant < 0 ? '−' : '+'} ${Math.abs(constant)}`;
    return choice(
      reverse ? 'expand-minus' : 'expand-plus',
      `Rearrange (x ${reverse ? '−' : '+'} ${a})² ${reverse ? '−' : '+'} 3x = 2(x ${reverse ? '+' : '−'} ${b})². Which expression equals x²?`,
      expression(reverse ? -c : c, d),
      [expression(reverse ? c : -c, d), expression(reverse ? -c : c, -d), expression(reverse ? c : -c, -d)],
      `Expand both squares and collect terms. The coefficient of x is ${reverse ? -c : c}, and the constant is ${a}² − 2 × ${b}² = ${d}.`,
      r,
    );
  };
  return [
    [
      choice(
        'strict-inequality',
        `Which integer satisfies ${3 * a - 1} < 3x + 2 ≤ ${3 * a + 2}?`,
        String(a),
        [a - 1, a + 1, a + 2].map(String),
        'Subtract 2, then divide by 3. Only the upper endpoint is included.',
        r,
      ),
      choice(
        'unlike-expression',
        `Which expression does NOT equal ${4 * x}?`,
        `2 × (${2 * x} − 1)`,
        [`${x + 1} × 4 − 4`, `${8 * x} ÷ 2`, `${5 * x} − ${x}`],
        'Multiply the two terms in brackets by 2. The result is 2 below the target.',
        r,
      ),
      numeric(
        'substitution',
        `For a = ${a}, evaluate 3a + a² − (a + a) ÷ a.`,
        3 * a + a * a - 2,
        'The quotient equals 2. Add the square to 3a and subtract 2.',
      ),
      numeric(
        'brackets',
        `Solve ${b + 1}(x − ${a}) + ${x + (b + 1) * a} = ${(b + 1) * x} + x.`,
        x,
        'Expand the brackets, then move all x terms to the left.',
      ),
      digitProblem(digits.join(''), true),
      choice(
        'tautology',
        'Which statement is true for every choice of A and B?',
        '(A AND B) OR (NOT A) OR (NOT B)',
        ['A AND (NOT B)', '(A OR B) AND (NOT A)', '(NOT A) AND (NOT B)'],
        'Either both are true, or at least one is false.',
        r,
      ),
      algebra(false),
      numeric(
        'echo',
        `An echo returns after ${2 * b} seconds. Sound travels at 1,224 km/h. How far away is the reflecting wall in metres?`,
        340 * b,
        'Divide by 3.6 to get 340 m/s. The sound travels to the wall and back.',
      ),
      choice(
        'non-square',
        'Which number cannot be the square of an integer?',
        String(n * n + 2),
        [n * n, (n - 1) ** 2, (n + 1) ** 2].map(String),
        `It lies strictly between ${n}² and ${n + 1}².`,
        r,
      ),
      quartic(1),
      domain(false),
    ],
    [
      numeric(
        'negative-inequality',
        `What is the smallest integer satisfying ${2 * a + 1} − 2x < 1?`,
        a + 1,
        'Dividing by −2 reverses the inequality. The bound is strict.',
      ),
      choice(
        'equivalent-value',
        `Which expression is equal to (${x} + 2)² − ${x}²?`,
        `4 × ${x + 1}`,
        [`4 × ${x}`, `2 × ${x + 1}`, `4 × ${x + 2}`],
        'Use the difference of two squares to obtain 2 × (2x + 2).',
        r,
      ),
      numeric(
        'signed-powers',
        `Evaluate 2a² − 3(a − 1) for a = −${a}.`,
        2 * a * a + 3 * (a + 1),
        'The square is positive. Subtracting three times a negative number adds to it.',
      ),
      numeric(
        'fractions',
        `Solve (x + ${b}) / 3 + (x − ${b}) / 2 = ${5 * a - b}/6.`,
        a,
        'Multiply both sides by 6. The left side becomes 5x minus the constant in the brackets.',
      ),
      digitProblem(digits.join(''), false),
      choice(
        'implication',
        'If A implies B, which statement must also hold?',
        'NOT B implies NOT A',
        ['B implies A', 'NOT A implies NOT B', 'A AND B'],
        'The contrapositive has exactly the same truth value as the original implication.',
        r,
      ),
      algebra(true),
      numeric(
        'sound-delay',
        `A signal lamp flashes as a horn sounds ${330 * x} m away. Sound travels at 1,188 km/h. Ignore light travel time. How many seconds later do you hear the horn?`,
        x,
        '1,188 ÷ 3.6 = 330 m/s. Divide the distance by this speed.',
      ),
      choice(
        'square-gap',
        `Which is the first perfect square greater than ${n * n + 1}?`,
        String((n + 1) ** 2),
        [n * n + 2 * n, (n + 1) ** 2 + 1, (n + 2) ** 2].map(String),
        `The next integer after ${n} is ${n + 1}. Square it.`,
        r,
      ),
      quartic(-1),
      domain(true),
    ],
  ];
}
export function mathematics(r: R) {
  return mix(originalMathematics(r), ...mathsVariants(r), r);
}

export function physicsVariants(r: R): [Question[], Question[]] {
  const m = int(r, 3, 9),
    t = int(r, 3, 8),
    a = int(r, 2, 5),
    v = int(r, 5, 12),
    h = int(r, 5, 20);
  const f = int(r, 3, 9) * 60,
    d = int(r, 2, 4),
    mu = int(r, 1, 3) / 10;
  const round = (x: number) => Math.round(x * 100) / 100;
  const diagram = (q: Question, type: 'incline' | 'lever' | 'vector', values: number[]): Question => ({
    ...q,
    diagram: { type, values },
  });
  return [
    [
      numeric(
        'gravity-drop',
        `A stone falls from rest for ${t} s near Earth. Ignore drag and use g = 9.8 m/s². What is its speed in m/s?`,
        round(9.8 * t),
        'Speed gained = g × time.',
      ),
      numeric(
        'opposed-forces',
        `A ${m} kg trolley is pulled right by ${m * a + 6} N and left by 6 N. Find the magnitude of its acceleration in m/s².`,
        a,
        'Subtract opposing forces and divide by mass.',
      ),
      choice(
        'si-velocity',
        `A car travels at ${v * 18} km/h. Which is its speed in SI base units?`,
        `${v * 5} m/s`,
        [`${v * 18} m/s`, `${v * 5} m/s²`, `${v * 18} km/h`],
        'Divide km/h by 3.6 to get metres per second.',
        r,
      ),
      choice(
        'si-weight',
        'Which combination of SI base units measures weight?',
        'kg·m/s²',
        ['kg·m/s', 'kg·m²/s²', 'kg'],
        'Weight is a force. A newton is a kilogram times a metre per second squared.',
        r,
      ),
      choice(
        'vector-pair',
        'Which pair consists entirely of vector quantities?',
        'Displacement and momentum',
        ['Distance and velocity', 'Speed and acceleration', 'Energy and force'],
        'Both displacement and momentum have a direction. Distance, speed and energy are scalars.',
        r,
      ),
      diagram(
        numeric(
          'horizontal-force',
          `A cable pulls with ${f} N at 30° above horizontal. Find its horizontal component in N to two decimal places.`,
          round(f * Math.cos(Math.PI / 6)),
          'The horizontal component is adjacent to the angle, so use F cos(30°).',
        ),
        'vector',
        [f, 30],
      ),
      diagram(
        numeric(
          'lever-weight',
          `A ${m * d} kg mass hangs 2 m left of a pivot on a light beam. What downward force in N balances it ${2 * d} m to the right? Use g = 10 m/s².`,
          m * 10,
          'Convert mass to weight, then equate the clockwise and anticlockwise moments.',
        ),
        'lever',
        [m * d * 10, 2, 2 * d],
      ),
      choice(
        'gravity-constant',
        'Which value best approximates gravitational acceleration near sea level on Earth?',
        '9.81 m/s²',
        ['9.81 m/s', '98.1 m/s²', '0.981 m/s²'],
        'Gravity changes downward velocity by about 9.81 m/s each second.',
        r,
      ),
      choice(
        'hydro',
        'Which energy conversion takes place in the generator connected to a water turbine?',
        'Mechanical to electrical',
        ['Electrical to mechanical', 'Gravitational to chemical', 'Thermal to kinetic'],
        'The spinning shaft supplies mechanical energy to the generator.',
        r,
      ),
      numeric(
        'journey-stop',
        `A bus covers ${v * 12} km in 2 h, stops for 30 minutes, then covers ${v * 3} km in 30 minutes. Find its average speed including the stop, in km/h.`,
        5 * v,
        'Divide total distance by three hours, including the stationary period.',
      ),
      choice(
        'heat-flow',
        'An insulated box holds a hot metal nut and a much larger, cooler metal bar in contact. Which way does heat initially flow?',
        'From the nut to the bar',
        [
          'From the bar to the nut',
          'Neither way because the box is insulated',
          'The larger heat capacity always supplies heat',
        ],
        'The temperature difference determines the direction of net heat transfer inside the box.',
        r,
      ),
      numeric(
        'weight-grams',
        `Find the weight in N of a ${m * 250} g package where g = 9.8 m/s².`,
        round(m * 2.45),
        'Convert grams to kilograms before multiplying by 9.8.',
      ),
      numeric(
        'collision',
        `A ${m} kg cart going right at ${v} m/s hits a stationary ${m} kg cart. They lock together. With no external horizontal impulse, what is their common speed in m/s?`,
        v / 2,
        'Momentum stays constant. The same momentum is shared by twice the mass.',
      ),
      numeric(
        'braking',
        `A ${m * 100} kg vehicle slows uniformly from ${round((v + a * t) * 3.6)} km/h to ${round(v * 3.6)} km/h in ${t} s. Find the magnitude of its net force in N.`,
        m * 100 * a,
        'Convert both speeds to m/s. Multiply the speed loss per second by the mass.',
      ),
      diagram(
        numeric(
          'rough-slope',
          `A ${m} kg block starts from rest on a 60° slope of vertical height ${h} m. It slides with kinetic friction coefficient ${mu}. Take g = 10 m/s². Find its speed at the bottom in m/s to two decimal places.`,
          round(Math.sqrt(20 * h * (1 - mu / Math.sqrt(3)))),
          'The slope length is h / sin 60°. Acceleration is g(sin 60° − μ cos 60°). Use v² = 2 × acceleration × slope length.',
        ),
        'incline',
        [m, 60, h],
      ),
    ],
    [
      numeric(
        'estimate-gravity',
        `A freely falling object starts at rest and reaches ${round(9.8 * t)} m/s in ${t} s. Estimate g in m/s² to the nearest whole number.`,
        10,
        'Divide final speed by time. Round 9.8 to 10.',
      ),
      numeric(
        'force-from-weight',
        `An object weighs ${10 * m} N where g = 10 m/s². A horizontal net force of ${m * a} N acts on it. Find its acceleration in m/s².`,
        a,
        'Mass = weight / g. Acceleration = net force / mass.',
      ),
      choice(
        'si-from-distance',
        'Which quotient gives a velocity in SI base units?',
        'Displacement in metres divided by seconds',
        [
          'Displacement in kilometres divided by hours',
          'Distance in metres divided by seconds squared',
          'Time in seconds divided by metres',
        ],
        'Velocity is displacement per unit time. Use metres and seconds.',
        r,
      ),
      choice(
        'si-momentum',
        'Which unit represents momentum?',
        'kg·m/s',
        ['kg·m/s²', 'kg·m²/s²', 'N/s'],
        'Momentum is mass times velocity. It can also be measured in N·s.',
        r,
      ),
      choice(
        'opposite-vectors',
        'Two cars travel at 60 km/h in opposite directions. Which statement must be true?',
        'Their speeds are equal and their velocities differ.',
        [
          'Their velocities are identical.',
          'Their momenta have equal magnitudes regardless of mass.',
          'Their accelerations must be opposite.',
        ],
        'Direction matters for velocity. Speed alone gives no information about mass or acceleration.',
        r,
      ),
      diagram(
        choice(
          'vertical-expression',
          'A force F is inclined at angle α above horizontal (α = 30° in the drawing). Which expression gives its upward component?',
          'F sin α',
          ['F cos α', 'F / sin α', 'F tan α'],
          'The vertical component is opposite α and F is the hypotenuse.',
          r,
        ),
        'vector',
        [f, 30],
      ),
      diagram(
        choice(
          'lever-direction',
          `A downward load of ${f} N acts 2 m left of a pivot. Which vertical force balances the light beam ${2 * d} m to the right?`,
          `${f / d} N downwards`,
          [`${f / d} N upwards`, `${f * d} N upwards`, `${f * d} N downwards`],
          'The longer arm needs a smaller downward force to create an opposing moment.',
          r,
        ),
        'lever',
        [f, 2, 2 * d],
      ),
      numeric(
        'gravity-height',
        `A ball is dropped from rest for ${t} s with no drag. Use g = 9.8 m/s². How far does it fall in metres?`,
        round(4.9 * t * t),
        'From rest, distance fallen is ½gt².',
      ),
      choice(
        'motor-energy',
        'A battery powers a motor lifting a load. Ignoring losses, what is the energy sequence?',
        'Chemical → electrical → mechanical → gravitational potential',
        [
          'Electrical → chemical → thermal → kinetic',
          'Mechanical → electrical → chemical → gravitational potential',
          'Chemical → thermal → electrical → elastic',
        ],
        'The battery supplies electricity, the motor turns and the load gains height.',
        r,
      ),
      numeric(
        'average-return',
        `A cyclist covers ${v * 2} km at ${2 * v} km/h and returns the same distance at ${v} km/h. Find the average speed for the round trip in km/h to two decimal places.`,
        round((4 * v) / 3),
        'The outward leg takes one hour and the return takes two. Divide total distance by three.',
      ),
      numeric(
        'heat-balance',
        `Equal masses of water at ${20 + a} °C and ${80 + a} °C are mixed in an insulated vessel of negligible heat capacity. Find the final temperature in °C.`,
        50 + a,
        'The water samples have equal heat capacities. Heat lost equals heat gained, so use the mean.',
      ),
      numeric(
        'scale-reading',
        `A ${m} kg box rests on a scale in a lift accelerating upwards at ${a} m/s². Use g = 10 m/s². What force in N does the scale exert on the box?`,
        m * (10 + a),
        'The upward normal force minus weight equals ma. Hence N = m(g + a).',
      ),
      numeric(
        'signed-momentum',
        `Two carts collide in isolation. One has mass ${m} kg and moves east at ${v} m/s. The other has mass ${m + 1} kg and moves west at ${v} m/s. Taking east as positive, find total momentum after impact in kg·m/s.`,
        -v,
        'Add the signed momenta before impact. Total momentum is conserved even if kinetic energy changes.',
      ),
      numeric(
        'engine-thrust',
        `A ${m * 100} kg car accelerates from ${v} to ${v + a * t} m/s in ${t} s against a constant resistance of ${f} N. Find the average driving force in N.`,
        m * 100 * a + f,
        'The driving force must supply the net force ma and overcome resistance.',
      ),
      diagram(
        numeric(
          'slope-friction',
          `A ${m} kg block slides down a 30° ramp with kinetic friction coefficient ${mu}. With g = 10 m/s², find the net force down the ramp in N to two decimal places.`,
          round(m * 10 * (0.5 - mu * Math.cos(Math.PI / 6))),
          'Subtract μmg cos(30°) from the downhill component mg sin(30°).',
        ),
        'incline',
        [m, 30],
      ),
    ],
  ];
}
export function physics(r: R) {
  return mix(originalPhysics(r), ...physicsVariants(r), r);
}
