"""Offline BD TOPO extraction. Run from repository root with Python 3 and Shapely 2.1+."""
import json
from datetime import date
from statistics import median
from urllib.request import urlopen
import shapely as geo
from shapely.geometry import shape

URL = ('https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature'
       '&SRSNAME=CRS:84&OUTPUTFORMAT=application/json&BBOX=-0.581,44.837,-0.566,44.846,CRS:84')


def fetch(layer):
    rows = []
    while True:
        url = f'{URL}&TYPENAMES=BDTOPO_V3:{layer}&COUNT=1000&STARTINDEX={len(rows)}'
        with urlopen(url, timeout=90) as response:
            page = json.load(response)
        if not rows:
            total = page['numberMatched']
        if not page['features'] or page['numberMatched'] != total:
            raise ValueError(f'Incomplete or changing layer {layer}')
        rows.extend(page['features'])
        if len(rows) >= total:
            if len(rows) != total or len({r['id'] for r in rows}) != total:
                raise ValueError(f'Inconsistent count for {layer}')
            return rows


# Local tangent plane at 44.8415° N. East and south in decimetres.
def local(feature):
    return geo.transform(shape(feature['geometry']),
                         lambda xy: (xy - [-.5735, 44.8415]) * [790660, -1111290])


def rings(poly):
    poly = geo.orient_polygons(poly)
    return [[round(n) for pt in list(r.coords)[:-1] for n in pt]
            for r in [poly.exterior, *poly.interiors]]


def polygons(g):
    return [rings(p) for p in geo.get_parts(geo.set_precision(g, 1)) if p.area]


def build():
    buildings = fetch('batiment')
    roads = fetch('troncon_de_route')
    waters = fetch('surface_hydrographique')
    extent = geo.box(-5930, -5001, 5930, 5001)
    river = geo.union_all([local(f) for f in waters if f['properties']['nature'] == 'Ecoulement naturel'])
    data = dict(source='BD TOPO © IGN — Licence Ouverte 2.0', extracted=str(date.today()),
                buildings=[], roads=[], river=polygons(river & extent), land=polygons(extent - river),
                pools=[p for f in waters if f['properties']['nature'] != 'Ecoulement naturel'
                       for p in polygons(local(f) & extent)])
    typical = median(f['properties']['hauteur'] for f in buildings if f['properties']['hauteur'])
    for f in buildings:
        prop = f['properties']
        height = prop['hauteur']
        # E = local fallback, I = IGN interpolation, D = other IGN values.
        method = 'E' if not height else 'I' if prop['methode_d_acquisition_altimetrique'].startswith('Interpolation') else 'D'
        poly, = polygons(geo.make_valid(local(f)))
        data['buildings'].append([round((height or typical)*10), method, poly])
        if f['id'] == 'batiment.29895906':
            # South-east edge overlooking Place de la Bourse, in decimetres.
            point = (2215, -350)
            assert local(f).contains(geo.Point(point))
            data['start'] = [round(point[0]), round(height*10), round(point[1])]
    for f in roads:
        # Zero denotes unknown width. Keep only the centreline within the area.
        for line in geo.get_parts(local(f) & extent):
            if line.length:
                data['roads'].append([round((f['properties']['largeur_de_chaussee'] or 0)*10),
                                      *[round(v) for pt in line.coords for v in pt]])
    with open('src/world/bordeaux.json', 'w') as out:
        json.dump(data, out, separators=(',', ':'))


if __name__ == '__main__':
    build()
