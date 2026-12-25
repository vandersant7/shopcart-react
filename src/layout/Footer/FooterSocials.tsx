import GitHubIcon from "@mui/icons-material/GitHub";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import { Box, IconButton, Stack, Typography } from "@mui/material";

const socialLinks = [
  {
    label: "LinkedIn de Evandro Santos",
    href: "https://www.linkedin.com/in/vandrodev",
    Icon: LinkedInIcon,
  },
  {
    label: "GitHub de Evandro Santos",
    href: "https://github.com/vandrodev",
    Icon: GitHubIcon,
  },
];

export default function FooterSocials() {
  return (
    <Box>
      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
        Redes Sociais
      </Typography>
      <Stack direction="row" spacing={1}>
        {socialLinks.map(({ label, href, Icon }) => (
          <IconButton
            key={href}
            color="inherit"
            component="a"
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
          >
            <Icon />
          </IconButton>
        ))}
      </Stack>
    </Box>
  );
}
