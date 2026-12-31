/** CODATA 2022 recommended values (NIST). Those without a spread are exact by definition of the SI. */
export const CONSTANTS: { s: string; name: string; v: string; u: string }[] = [
  ['c', 'Speed of light', '299792458', 'm/s'], ['h', 'Planck constant', '6.62607015e-34', 'J s'], ['ħ', 'Planck constant over 2π', '1.054571817e-34', 'J s'], ['e', 'Elementary charge', '1.602176634e-19', 'C'], ['k', 'Boltzmann constant', '1.380649e-23', 'J/K'], ['Nₐ', 'Avogadro constant', '6.02214076e23', '1/mol'], ['R', 'Gas constant', '8.314462618', 'J/(mol K)'], ['F', 'Faraday constant', '96485.33212', 'C/mol'],
  ['G', 'Gravitational constant', '6.67430e-11', 'm³/(kg s²)'], ['g', 'Standard gravity', '9.80665', 'm/s²'], ['atm', 'Standard atmosphere', '101325', 'Pa'], ['σ', 'Stefan-Boltzmann constant', '5.670374419e-8', 'W/(m² K⁴)'], ['b', 'Wien displacement constant', '2.897771955e-3', 'm K'], ['ε₀', 'Electric constant', '8.8541878188e-12', 'F/m'], ['μ₀', 'Magnetic constant', '1.25663706127e-6', 'N/A²'], ['α', 'Fine-structure constant', '7.2973525643e-3', ''],
  ['mₑ', 'Electron mass', '9.1093837139e-31', 'kg'], ['mₚ', 'Proton mass', '1.67262192595e-27', 'kg'], ['mₙ', 'Neutron mass', '1.67492750056e-27', 'kg'], ['u', 'Atomic mass unit', '1.66053906892e-27', 'kg'], ['a₀', 'Bohr radius', '5.29177210544e-11', 'm'], ['R∞', 'Rydberg constant', '10973731.568157', '1/m'], ['μB', 'Bohr magneton', '9.2740100657e-24', 'J/T'], ['eV', 'Electronvolt', '1.602176634e-19', 'J'],
].map(([s, name, v, u]) => ({ s, name, v, u }));
export const UNITS: Record<string, [string, number, number?][]> = {
  Length: [['millimetre', 1e-3], ['centimetre', 0.01], ['metre', 1], ['kilometre', 1000], ['inch', 0.0254], ['foot', 0.3048], ['yard', 0.9144], ['mile', 1609.344], ['nautical mile', 1852], ['micrometre', 1e-6], ['nanometre', 1e-9], ['light year', 9460730472580800]],
  Mass: [['milligram', 1e-6], ['gram', 0.001], ['kilogram', 1], ['tonne', 1000], ['ounce', 0.028349523125], ['pound', 0.45359237], ['stone', 6.35029318], ['carat', 2e-4]],
  Temperature: [['°C', 1, 273.15], ['°F', 5 / 9, 459.67 * 5 / 9], ['kelvin', 1, 0]],
  Area: [['cm²', 1e-4], ['m²', 1], ['hectare', 1e4], ['km²', 1e6], ['ft²', 0.09290304], ['acre', 4046.8564224], ['square mile', 2589988.110336]],
  Volume: [['millilitre', 1e-6], ['litre', 1e-3], ['m³', 1], ['US teaspoon', 4.92892159375e-6], ['US cup', 2.365882365e-4], ['US gallon', 3.785411784e-3], ['imperial pint', 5.6826125e-4], ['imperial gallon', 4.54609e-3]],
  Speed: [['m/s', 1], ['km/h', 1 / 3.6], ['mile/h', 0.44704], ['knot', 1852 / 3600], ['ft/s', 0.3048]],
  Time: [['millisecond', 1e-3], ['second', 1], ['minute', 60], ['hour', 3600], ['day', 86400], ['week', 604800], ['year (365.25 days)', 31557600]],
  Energy: [['joule', 1], ['kilojoule', 1000], ['calorie', 4.184], ['kilocalorie', 4184], ['watt hour', 3600], ['kilowatt hour', 3.6e6], ['electronvolt', 1.602176634e-19], ['BTU', 1055.05585262]],
  Power: [['watt', 1], ['kilowatt', 1000], ['megawatt', 1e6], ['metric horsepower', 735.49875], ['mechanical horsepower', 745.6998715822702]],
  Force: [['newton', 1], ['kilonewton', 1000], ['kilogram-force', 9.80665], ['pound-force', 4.4482216152605], ['dyne', 1e-5]],
  Pressure: [['pascal', 1], ['kilopascal', 1000], ['hectopascal', 100], ['bar', 1e5], ['atmosphere', 101325], ['psi', 6894.757293168], ['mmHg', 133.322387415]],
  Angle: [['degree', Math.PI / 180], ['radian', 1], ['gradian', Math.PI / 200], ['turn', 2 * Math.PI], ['arcminute', Math.PI / 10800], ['arcsecond', Math.PI / 648000]],
  Data: [['bit', 0.125], ['byte', 1], ['kilobyte', 1e3], ['megabyte', 1e6], ['gigabyte', 1e9], ['terabyte', 1e12], ['kibibyte', 1024], ['mebibyte', 1048576], ['gibibyte', 1073741824]],
};
