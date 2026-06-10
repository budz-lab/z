```javascript
// ======================================
// INISIALISASI PETA
// ======================================

const map = L.map('map').setView([-7.98,112.63],12);

// ======================================
// BASEMAP
// ======================================

const osm = L.tileLayer(
'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
{
attribution:'© OpenStreetMap'
}
).addTo(map);

const satellite = L.tileLayer(
'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
);

L.control.layers({
"OpenStreetMap":osm,
"Satellite":satellite
}).addTo(map);

L.control.scale().addTo(map);

// ======================================
// KOORDINAT CURSOR
// ======================================

map.on('mousemove',function(e){

document.getElementById('coordinate').innerHTML=

'X : '
+
e.latlng.lng.toFixed(6)

+
'<br>Y : '
+
e.latlng.lat.toFixed(6);

});

// ======================================
// LOAD DATA
// ======================================

Promise.all([

fetch('data/SD.geojson').then(r=>r.json()),
fetch('data/kelurahan.geojson').then(r=>r.json()),
fetch('data/jangkauan.geojson').then(r=>r.json()),
fetch('data/jalan.geojson').then(r=>r.json())

])

.then(([sd,kel,jangkauan,jalan])=>{

console.log("SD :",sd.features.length);
console.log("Kelurahan :",kel.features.length);
console.log("Jangkauan :",jangkauan.features.length);
console.log("Jalan :",jalan.features.length);

// ======================================
// DASHBOARD
// ======================================

document.getElementById('jumlahSekolah').innerHTML=
sd.features.length;

document.getElementById('jumlahKelurahan').innerHTML=
kel.features.length;

let totalPct=0;

kel.features.forEach(f=>{

const nilai=
parseFloat(
f.properties["pct terlayani"]
)||0;

totalPct+=nilai;

});

document.getElementById('rataPelayanan').innerHTML=

(
totalPct/
kel.features.length
).toFixed(2)

+' %';

// ======================================
// JALAN
// ======================================

const jalanLayer=L.geoJSON(jalan,{

style:{
color:'#555',
weight:1
}

}).addTo(map);

// ======================================
// KELURAHAN
// ======================================

const kelLayer=L.geoJSON(kel,{

style:{
color:'#1565c0',
weight:1.5,
fillColor:'#42a5f5',
fillOpacity:0.20
},

onEachFeature:function(feature,layer){

const p=feature.properties;

layer.bindPopup(`

<h3>${p.WADMKD}</h3>

<table class="popupTable">

<tr>
<td>Kecamatan</td>
<td>${p.WADMKC || "-"}</td>
</tr>

<tr>
<td>Luas</td>
<td>${p.luas || "-"}</td>
</tr>

<tr>
<td>Luas Terlayani</td>
<td>${p.Clipped_Luas || "-"}</td>
</tr>

<tr>
<td>Persentase</td>
<td>${p["pct terlayani"] || "-"}%</td>
</tr>

</table>

`);

}

}).addTo(map);

// ======================================
// JANGKAUAN
// ======================================

const jangkauanLayer=L.geoJSON(jangkauan,{

style:{
color:'orange',
weight:3
}

}).addTo(map);

// ======================================
// SEKOLAH
// ======================================

const sekolahLayer=L.geoJSON(sd,{

pointToLayer:function(feature,latlng){

return L.circleMarker(latlng,{

radius:6,
fillColor:'red',
fillOpacity:1,
color:'#fff',
weight:1

});

},

onEachFeature:function(feature,layer){

const p=feature.properties;

layer.bindPopup(`

<h3>${p.remark || "-"}</h3>

<table class="popupTable">

<tr>
<td>Nama</td>
<td>${p.remark || "-"}</td>
</tr>

<tr>
<td>Alamat</td>
<td>${p.alamat_1 || "-"}</td>
</tr>

<tr>
<td>Status</td>
<td>${p.status_1 || "-"}</td>
</tr>

<tr>
<td>Zona</td>
<td>${p.namobj || "-"}</td>
</tr>

<tr>
<td>Telepon</td>
<td>${p.telepon || "-"}</td>
</tr>

<tr>
<td>Dinas</td>
<td>${p.sbdata || "-"}</td>
</tr>

</table>

`);

}

}).addTo(map);

// ======================================
// SEARCH SEKOLAH
// ======================================

const input=
document.getElementById('searchInput');

input.addEventListener('keyup',function(){

const keyword=
this.value.toLowerCase();

sekolahLayer.eachLayer(function(layer){

const nama=
layer.feature.properties.remark
.toLowerCase();

if(
nama.includes(keyword)
){

layer.setStyle({
fillColor:'yellow'
});

}
else{

layer.setStyle({
fillColor:'red'
});

}

});

});

// ======================================
// FILTER STATUS
// ======================================

const filter=
document.getElementById('statusFilter');

filter.addEventListener('change',function(){

const nilai=
this.value;

sekolahLayer.eachLayer(function(layer){

const status=
(layer.feature.properties.status_1||"")
.toUpperCase();

if(
nilai==="all"
){

layer.addTo(map);

}
else{

if(
status.includes(nilai)
){

layer.addTo(map);

}
else{

map.removeLayer(layer);

}

}

});

});

// ======================================
// FIT BOUNDS
// ======================================

map.fitBounds(
kelLayer.getBounds()
);

})

.catch(error=>{

console.error(error);

alert(
"Ada error membaca GeoJSON. Cek Console Browser."
);

});
```
