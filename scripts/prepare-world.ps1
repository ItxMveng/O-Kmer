$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
[xml]$osm=Get-Content 'data/yaounde.osm'
$originLon=11.520
$originLat=3.851
$bounds=@(11.514,3.845,11.526,3.857)
$nodes=@{}
foreach($n in $osm.osm.node){$nodes[$n.id]=$n}
$roads=[System.Collections.Generic.List[object]]::new()
$buildings=[System.Collections.Generic.List[object]]::new()
$pois=[System.Collections.Generic.List[object]]::new()
function Point($node){
  return @([math]::Round(([double]$node.lon-$originLon)*111320*[math]::Cos($originLat*[math]::PI/180),2),[math]::Round(($originLat-[double]$node.lat)*111320,2))
}
foreach($way in $osm.osm.way){
  $tags=@{};foreach($tag in $way.tag){$tags[$tag.k]=$tag.v}
  if(!$tags.ContainsKey('highway') -and !$tags.ContainsKey('building')){continue}
  $points=@();foreach($nd in $way.nd){if($nodes.ContainsKey($nd.ref)){$points+= ,(Point $nodes[$nd.ref])}}
  if($points.Count -lt 2){continue}
  $inside=@($points | Where-Object { [math]::Abs($_[0]) -le 668 -and [math]::Abs($_[1]) -le 668 })
  if(!$inside.Count){continue}
  $entry=@{id=$way.id;points=$points;tags=$tags;editedAt=$way.timestamp}
  if($tags.ContainsKey('building')){if($points.Count -ge 4 -and $inside.Count -eq $points.Count){$buildings.Add($entry)}}
  elseif($tags.highway -notin @('proposed','construction','motorway','motorway_link')){$roads.Add($entry)}
}
foreach($n in $osm.osm.node){
  $tags=@{};foreach($tag in $n.tag){$tags[$tag.k]=$tag.v}
  if($tags.name -and ($tags.amenity -or $tags.shop -or $tags.place)){
    $p=Point $n;if([math]::Abs($p[0]) -lt 668 -and [math]::Abs($p[1]) -lt 668){$pois.Add(@{id=$n.id;point=$p;tags=$tags})}
  }
}
$world=@{origin=@($originLon,$originLat);bounds=$bounds;extentMeters=1336;source='OpenStreetMap contributors';license='ODbL-1.0';retrievedDate='2026-12-03';attributionUrl='https://www.openstreetmap.org/copyright';fidelity=@{footprints='mapped';heights='OSM where tagged; otherwise estimated';facades='reconstructed, not surveyed';terrain='not yet integrated'};roads=$roads;buildings=$buildings;places=$pois}
New-Item -ItemType Directory -Force dist/data | Out-Null
$world | ConvertTo-Json -Depth 15 -Compress | Set-Content dist/data/yaounde-world.json -Encoding utf8
Write-Output "Prepared $($roads.Count) road ways, $($buildings.Count) buildings and $($pois.Count) named places."
