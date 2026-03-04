import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Menu, { Item as MenuItem } from "rc-menu";
import Dropdown from "rc-dropdown";
import clsx from "clsx";
import debounce from "lodash/debounce";

import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { StatusBlock } from "@/shared/ui/StatusBlock/StatusBlock";
import {
  loadRecipes,
  recipesActions,
  selectVisibleRecipes,
} from "./recipesSlice";

import styles from "./RecipesPage.module.scss";
import "rc-menu/assets/index.css";

export function RecipesPage() {
  const dispatch = useAppDispatch();
  const { status, error, page, pageSize, total, query } = useAppSelector(
    (s) => s.recipes,
  );

  console.log("¡ ⛰️ ~ RecipesPage ~ total⛰️ !", total);

  const items = useAppSelector(selectVisibleRecipes);

  console.log("¡ ⛰️ ~ RecipesPage ~ items⛰️ !", items);

  //get q query params from URL and sync with state
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const q = urlParams.get("q");
    if (q !== null) {
      dispatch(recipesActions.setQuery(q));
    }
  }, [dispatch]);

  //Set the page param to current page on window url
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set("page", page.toString());
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${urlParams.toString()}`,
    );
  }, [page]);

  useEffect(() => {
    dispatch(loadRecipes());
  }, [dispatch, page, pageSize]);

  // NOTE: debouncedSetQuery is here, but re-fetch and URL sync are intentionally left as interview challenges.
  const debouncedSetQuery = useMemo(() => {
    return debounce((value: string) => {
      const urlParams = new URLSearchParams(window.location.search);
      urlParams.set("q", value);
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${urlParams.toString()}`,
      );
      return dispatch(recipesActions.setQuery(value));
    }, 300);
  }, [dispatch]);

  useEffect(() => () => debouncedSetQuery.cancel(), [debouncedSetQuery]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const menuItems = [
    <MenuItem key="1">1st item</MenuItem>,
    <MenuItem key="2">2nd item</MenuItem>,
  ];
  const menu = <Menu>{menuItems}</Menu>;

  const sortMenu = (
    <Menu
      onSelect={() => {
        // Intentionally a no-op.
        // Interview challenge: implement sorting via API or client-side.
      }}
    >
      <MenuItem key="name:asc">Name ↑ (TODO)</MenuItem>
      <MenuItem key="name:desc">Name ↓ (TODO)</MenuItem>
    </Menu>
  );

  return (
    <div className={styles.root}>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          defaultValue={query}
          placeholder="Search recipes…"
          onChange={(e) => {
            // Intentionally does NOT trigger re-fetch. Candidate decides behavior.
            debouncedSetQuery(e.target.value);
          }}
        />

        <Dropdown overlay={sortMenu} trigger={["click"]}>
          <button className={styles.sortBtn} type="button">
            Sort (TODO)
          </button>
        </Dropdown>

        <Dropdown overlay={menu}>
          <button>Actions</button>
        </Dropdown>
      </div>

      {status === "loading" && (
        <StatusBlock
          variant="loading"
          title="Loading"
          description="Fetching recipes…"
        />
      )}

      {status === "failed" && (
        <StatusBlock
          variant="error"
          title="Error"
          description={error ?? "Something went wrong"}
          action={
            <button type="button" onClick={() => dispatch(loadRecipes())}>
              Retry
            </button>
          }
        />
      )}

      {status === "succeeded" && items.length === 0 && (
        <StatusBlock
          variant="empty"
          title="No results"
          description="Try another search query."
        />
      )}

      {status === "succeeded" && items.length > 0 && (
        <>
          <ul className={styles.grid}>
            {items.map((r) => (
              <li key={r.id} className={clsx(styles.card)}>
                <Link to={`/recipes/${r.id}`} className={styles.cardLink}>
                  <img
                    className={styles.image}
                    src={r.image}
                    alt={r.name}
                    loading="lazy"
                  />
                  <div className={styles.name}>{r.name}</div>
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.pager}>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => dispatch(recipesActions.setPage(page - 1))}
            >
              Prev
            </button>
            <span className={styles.pageInfo}>
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => dispatch(recipesActions.setPage(page + 1))}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
