import { Box, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import type { FooterLink } from "./footerData";

interface FooterLinksProps {
  title: string;
  links: FooterLink[];
}

export default function FooterLinks({ title, links }: FooterLinksProps) {
  return (
    <Box>
      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
        {title}
      </Typography>
      <Stack spacing={1}>
        {links.map((link) => (
          <Link
            key={`${link.label}-${link.href}`}
            component={RouterLink}
            to={link.href}
            color="inherit"
            underline="hover"
          >
            {link.label}
          </Link>
        ))}
      </Stack>
    </Box>
  );
}
