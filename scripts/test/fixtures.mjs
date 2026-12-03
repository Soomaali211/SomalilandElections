// Test fixtures built in code (real 2024 numbers, same layout as the Wikipedia article tables).
const ROWS = `Awdal|Zeila|5281|2446|15
Awdal|Lughaya|5360|1206|16
Awdal|Borama|44771|13154|155
Awdal|Baki|11923|1085|25
Maroodi Jeex|Gabiley|7559|46103|234
Maroodi Jeex|Hargeisa|130111|103412|3090
Maroodi Jeex|Baligubadle|4727|5308|60
Maroodi Jeex|Salahlay|8178|979|260
Sahil|Berbera|13390|18143|130
Sahil|Sheikh|5823|5581|23
Togdheer|Burao|80513|18642|399
Togdheer|Odweyne|26918|782|42
Togdheer|Buhoodle|3410|510|18
Sool|Aynabo|13136|2823|98
Sool|Las Anod|0|0|0
Sool|Hudun|1436|31|0
Sool|Taleh|0|0|0
Sanag|Garadag|5520|1818|15
Sanag|El Afweyn|11314|1315|33
Sanag|Erigavo|28538|2181|86
Sanag|Badhan|0|0|0
Sanag|Dhahar|0|0|0`.split('\n').map((l) => l.split('|'));
const f = (n) => Number(n).toLocaleString('en-US');
export const wikipediaHtml = () => `<html><body><p>Official results...<sup>[21]</sup></p>
<table class="infobox"><tr><th>Nominee</th><td>Abdirahman Mohamed Abdullahi</td></tr><tr><th>Popular vote</th><td>500,00</td></tr></table>
<table class="wikitable"><tbody>
<tr><th colspan="2">Candidate</th><th>Running mate</th><th>Party</th><th>Votes</th><th>%</th></tr>
<tr><td></td><td>Abdirahman Mohamed Abdullahi</td><td>Mohamed Aw-Ali Abdi</td><td>Waddani</td><td>407,908</td><td>63.92</td></tr>
<tr><td></td><td>Muse Bihi Abdi</td><td>Mohamoud Hassan Saajin</td><td>Peace, Unity, and Development Party</td><td>225,519</td><td>35.34</td></tr>
<tr><td></td><td>Faysal Ali Warabe</td><td>Abdirashid Duale Diriye</td><td>For Justice and Development</td><td>4,699</td><td>0.74</td></tr>
<tr><th colspan="2">Total</th><td></td><td></td><td>638,126</td><td>100.00</td></tr>
<tr><td colspan="2">Valid votes</td><td></td><td></td><td>638,126</td><td>98.45</td></tr>
<tr><td colspan="2">Invalid/blank votes</td><td></td><td></td><td>10,037</td><td>1.55</td></tr>
<tr><th colspan="2">Total votes</th><td></td><td></td><td>648,163</td><td>100.00</td></tr>
<tr><td colspan="2">Registered voters/turnout</td><td></td><td></td><td>1,227,048</td><td>52.82</td></tr></tbody></table>
<table class="wikitable"><tbody>
<tr><th rowspan="2">#</th><th rowspan="2">Region</th><th rowspan="2">District</th><th colspan="2">Waddani</th><th colspan="2">Kulmiye</th><th colspan="2">UCID</th><th colspan="2">Total votes</th><th colspan="2">Margin</th></tr>
<tr><th>Votes</th><th>%</th><th>Votes</th><th>%</th><th>Votes</th><th>%</th><th>Votes</th><th>%</th><th>Votes</th><th>%</th></tr>
${ROWS.map(([r, d, w, k, u], i) => `<tr><td>${i + 1}</td><td><a href="/wiki/${r}">${r}</a></td><td>${d}</td><td>${f(w)}</td><td>–</td><td>${f(k)}</td><td>–</td><td>${f(u)}</td><td>–</td><td>0</td><td>–</td><td>0</td><td>–</td></tr>`).join('\n')}
</tbody></table></body></html>`;
export const slnecTable = () => `<html><body><table><tr><th>Region</th><th>Waddani</th><th>Kulmiye</th><th>UCID</th><th>Total</th></tr><tr><td>Awdal</td><td>67,335</td><td>17,891</td><td>211</td><td>85,437</td></tr><tr><td>Maroodi Jeex</td><td>150,575</td><td>155,802</td><td>3,644</td><td>0</td></tr><tr><td>Sahil</td><td>19,213</td><td>23,724</td><td>153</td><td>0</td></tr><tr><td>Sanaag</td><td>45,372</td><td>5,314</td><td>134</td><td>0</td></tr><tr><td>Sool</td><td>14,572</td><td>2,854</td><td>98</td><td>0</td></tr><tr><td>Togdheer</td><td>110,841</td><td>19,934</td><td>459</td><td>0</td></tr></table><a href="/files/Tirada Codadka Doorashada Madaxtooyadda 2024.pdf">Presidential Election Results 2024</a></body></html>`;
export const slnecChart = () => `<html><body><script>new Chart(c,{data:{labels:['Awdal','Maroodi Jeex','Sahil','Sanaag','Sool','Togdheer'],datasets:[{label:'Waddani',data:[67335,150575,19213,45372,14572,110841]},{label:'Kulmiye',data:[17891,155802,23724,5314,2854,19934]},{label:'UCID',data:[211,3644,153,134,98,459]}]}})</script></body></html>`;
export const slnecChallenge = () => '<html><head><title>Bot Verification</title></head><body><h3>slnec.com: Verifying that you are not a robot...</h3></body></html>';
