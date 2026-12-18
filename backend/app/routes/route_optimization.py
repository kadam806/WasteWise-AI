import math

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ortools.constraint_solver import pywrapcp
from ortools.constraint_solver import routing_enums_pb2

from app.database.connection import db
from app.routes.auth import get_current_user


router = APIRouter(
    prefix="/api/routes",
    tags=["Route Optimization"]
)


class RouteRequest(BaseModel):
    start_latitude: float = Field(ge=-90, le=90)
    start_longitude: float = Field(ge=-180, le=180)
    return_to_start: bool = True


def calculate_distance(lat1, lon1, lat2, lon2):

    earth_radius = 6371

    lat1 = math.radians(lat1)
    lon1 = math.radians(lon1)

    lat2 = math.radians(lat2)
    lon2 = math.radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlon / 2) ** 2
    )

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return earth_radius * c


@router.post("/optimize")
def optimize_route(
    data: RouteRequest,
    current_user: dict = Depends(get_current_user)
):

    if current_user.get("role") not in ["admin", "staff"]:
        raise HTTPException(
            status_code=403,
            detail="Only admin and staff can optimize routes"
        )

    areas = list(db.areas.find())

    if not areas:
        raise HTTPException(
            status_code=404,
            detail="No registered areas found"
        )

    locations = [
        {
            "name": "Starting Location",
            "latitude": data.start_latitude,
            "longitude": data.start_longitude,
            "number_of_bins": 0,
            "is_depot": True
        }
    ]

    for area in areas:

        if "latitude" not in area or "longitude" not in area:
            continue

        locations.append({
            "area_id": area.get("area_id"),
            "name": area.get("name"),
            "latitude": float(area["latitude"]),
            "longitude": float(area["longitude"]),
            "number_of_bins": area.get("number_of_bins", 0),
            "is_depot": False
        })

    if len(locations) < 2:
        raise HTTPException(
            status_code=400,
            detail="At least one area with coordinates is required"
        )

    count = len(locations)

    distance_matrix = []

    for i in range(count):

        row = []

        for j in range(count):

            distance = calculate_distance(
                locations[i]["latitude"],
                locations[i]["longitude"],
                locations[j]["latitude"],
                locations[j]["longitude"]
            )

            row.append(int(distance * 1000))

        distance_matrix.append(row)

    manager = pywrapcp.RoutingIndexManager(
        count,
        1,
        0
    )

    routing = pywrapcp.RoutingModel(manager)

    def distance_callback(from_index, to_index):

        from_node = manager.IndexToNode(from_index)
        to_node = manager.IndexToNode(to_index)

        return distance_matrix[from_node][to_node]

    callback_index = routing.RegisterTransitCallback(
        distance_callback
    )

    routing.SetArcCostEvaluatorOfAllVehicles(
        callback_index
    )

    search_parameters = pywrapcp.DefaultRoutingSearchParameters()

    search_parameters.first_solution_strategy = (
        routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    )

    search_parameters.local_search_metaheuristic = (
        routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    )

    search_parameters.time_limit.seconds = 5

    if not data.return_to_start:
        routing.solver().Add(
            routing.NextVar(routing.End(0)) == routing.Start(0)
        )

    solution = routing.SolveWithParameters(search_parameters)

    if solution is None:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate optimized route"
        )

    index = routing.Start(0)

    ordered_locations = []
    total_distance = 0
    sequence = 1

    while not routing.IsEnd(index):

        node = manager.IndexToNode(index)

        if node != 0:

            location = locations[node]

            ordered_locations.append({
                "sequence": sequence,
                "area_id": location.get("area_id"),
                "area": location["name"],
                "latitude": location["latitude"],
                "longitude": location["longitude"],
                "number_of_bins": location["number_of_bins"]
            })

            sequence += 1

        previous_index = index
        index = solution.Value(routing.NextVar(index))

        total_distance += routing.GetArcCostForVehicle(
            previous_index,
            index,
            0
        )

    distance_km = round(total_distance / 1000, 2)

    estimated_time_minutes = round(
        (distance_km / 20) * 60
    )

    return {
        "message": "Route optimized successfully using Google OR-Tools",
        "algorithm": "OR-Tools Guided Local Search",
        "total_areas": len(ordered_locations),
        "total_distance_km": distance_km,
        "estimated_time_minutes": estimated_time_minutes,
        "return_to_start": data.return_to_start,
        "route": ordered_locations
    }